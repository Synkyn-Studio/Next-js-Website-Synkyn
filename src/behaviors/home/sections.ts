import type { Scope } from "@/lib/runtime/scope";
import { steadyVideo } from "@/lib/runtime/steady-video";

/**
 * "What we do" rows (components/home/ServicesSection). Each background video
 * loads as its row comes within about a screen and a half of the viewport, and plays only
 * while the row is on screen. Also fades each row's copy in the first time it
 * arrives.
 */
export function servicesReel(scope: Scope) {
  const section = document.getElementById("services");
  if (!section) return;
  const panels = Array.from(section.querySelectorAll<HTMLElement>(".svc-panel"));
  if (!panels.length) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Vimeo iframes, or <video> loops of our own (public/videos).
  const frames = panels.map((p) => p.querySelector<HTMLIFrameElement | HTMLVideoElement>(".svc-video"));
  const steady = frames.map((f) => (f instanceof HTMLVideoElement ? steadyVideo(scope, f) : null));
  // null until the first update, so every frame is told its state once.
  const playing: (boolean | null)[] = panels.map(() => null);

  const send = (i: number, method: "play" | "pause") => {
    const f = frames[i];
    if (f instanceof HTMLVideoElement) {
      // Only once it has been asked to load (preload="none" until then).
      if (f.preload === "none") return;
      steady[i]?.[method]();
      return;
    }
    const win = f?.contentWindow;
    if (win && f?.src) win.postMessage(JSON.stringify({ method }), "https://player.vimeo.com");
  };
  const show = (f: Element) => f.classList.add("is-loaded");
  // Loads queued by this run (per run, so a disposed earlier run never blocks one).
  const pendingLoad = new Set<number>();
  const load = (i: number) => {
    const f = frames[i];
    if (!f || f.classList.contains("is-loaded") || pendingLoad.has(i)) return;
    if (f instanceof HTMLVideoElement) {
      // Start buffering now; the poster shows straight away, the loop plays once on screen.
      f.preload = "auto";
      f.load();
      show(f);
      if (playing[i]) send(i, "play");
      return;
    }
    /*
      Already given its src by an earlier run of this behaviour (React runs
      effects twice in development, and the page can remount on navigation):
      its load listener went with that run's scope, so just show it.
    */
    if (f.getAttribute("src")) { show(f); return; }
    if (!f.dataset.src) return;
    scope.on(f, "load", () => {
      show(f);
      if (!playing[i]) send(i, "pause");
    }, { once: true });
    // Never leave a frame invisible if its load event is missed.
    scope.timeout(() => show(f), 5000);
    /*
      Creating a player is a heavy one-off; do it in an idle moment rather
      than in the middle of a scroll frame (but within 600ms regardless).
    */
    pendingLoad.add(i);
    const start = () => { if (scope.alive && !f.getAttribute("src") && f.dataset.src) f.src = f.dataset.src; };
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    if (ric) ric(start, { timeout: 600 }); else scope.timeout(start, 120);
  };

  if (!reduceMotion) section.classList.add("is-armed");
  scope.add(() => section.classList.remove("is-armed"));

  /*
    The first row is already "near" when Home opens, and its 3 MB loop used to
    download ahead of the hero video (about 17s of a 1.5 Mbps connection). Nothing
    here loads until the visitor starts scrolling, or the hero has reached its
    sharpest version, or 30s have passed.
  */
  let held = window.scrollY < 8;
  const release = () => { if (held) { held = false; update(); } };
  if (held) {
    scope.on(document, "synkyn:herosettled", release, { once: true });
    scope.timeout(release, 30000);
  }

  /*
    One download at a time, the row nearest the middle of the screen first. Two
    rows are often partly visible; loading both halved the speed of each, and at
    3 Mbps the first took 10s to be able to play through.
  */
  let recheck: number | null = null;
  const onScreen = (p: HTMLElement) => { const { top, bottom } = p.getBoundingClientRect(); return top < window.innerHeight && bottom > 0; };
  const busy = () => frames.some((f, i) => f instanceof HTMLVideoElement && f.preload !== "none" && !steady[i]?.loaded() && onScreen(panels[i]));
  const nearest = () => {
    const offs = panels.map((p) => { const { top, bottom } = p.getBoundingClientRect(); return Math.abs((top + bottom - window.innerHeight) / 2); });
    return offs.indexOf(Math.min(...offs));
  };

  let queued = false;
  const update = () => {
    queued = false;
    if (window.scrollY >= 8) held = false;
    const vh = window.innerHeight;
    const first = nearest();
    if (!held && panels[first].getBoundingClientRect().top < vh * 1.5) load(first);
    panels.forEach((p, i) => {
      const { top, bottom } = p.getBoundingClientRect();
      const on = top < vh && bottom > 0;
      if (!held && top < vh * 1.5 && bottom > -vh) {
        if (i === first || !busy()) load(i);
        else if (recheck === null) recheck = scope.timeout(() => { recheck = null; update(); }, 500);
      }
      if (on && top < vh * 0.8) p.classList.add("is-in");
      if (on !== playing[i]) { playing[i] = on; send(i, on ? "play" : "pause"); }
    });
  };
  const onScroll = () => {
    if (queued) return;
    queued = true;
    scope.raf(update);
  };
  scope.on(window, "scroll", onScroll, { passive: true });
  scope.on(window, "resize", onScroll, { passive: true });
  update();
}

/**
 * Pauses the decorative CSS animations of a section while it is off-screen
 * (see styles/pages/home/offscreen-pause.css). They keep the compositor busy
 * otherwise, which costs frames everywhere else on the page.
 */
export function pauseOffscreenDecor(scope: Scope) {
  if (!("IntersectionObserver" in window)) return;
  const sections = ["#research-sponsors"]
    .map((sel) => document.querySelector(sel))
    .filter((el): el is Element => !!el);
  if (!sections.length) return;
  const io = scope.observe(new IntersectionObserver((entries) => {
    entries.forEach((entry) => entry.target.classList.toggle("is-offscreen", !entry.isIntersecting));
  }, { rootMargin: "200px 0px" }));
  sections.forEach((el) => io.observe(el));
  scope.add(() => sections.forEach((el) => el.classList.remove("is-offscreen")));
}

/**
 * index.html — GSAP sponsor marquee. Takes the loop over from the CSS keyframes
 * (fallback before GSAP loads) at the same position, then adds a staggered
 * flywheel-style hover/touch inertia, a scroll-velocity boost,
 * and pauses the loops while the section is off-screen.
 */
export function sponsorShowcase(scope: Scope) {
  const { gsap, ScrollTrigger } = window;
  const section = document.getElementById("research-sponsors");
  if (!gsap || !ScrollTrigger || !section) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  gsap.registerPlugin(ScrollTrigger);
  const rows = Array.from(section.querySelectorAll<HTMLElement>(".logo-carousel-row"));
  if (!rows.length) return;

  // Where the CSS keyframe loop currently is, so the hand-over doesn't jump.
  const cssProgress = (track: HTMLElement) => {
    const anim = typeof track.getAnimations === "function" ? track.getAnimations()[0] : undefined;
    const duration = Number(anim?.effect?.getTiming().duration) || 0;
    const time = Number(anim?.currentTime) || 0;
    return duration ? (time % duration) / duration : 0;
  };

  /*
    Never an empty stretch: each half of the track (the loop shifts by -50%)
    must be wider than the visible row plus one full logo set, on any screen
    or zoom level. Short tracks are topped up with decorative clones of the
    set, added equally to both halves so the -50% loop stays seamless.
  */
  const fill = (row: HTMLElement, track: HTMLElement) => {
    const set = Number(track.dataset.set) || 0;
    const items = Array.from(track.children) as HTMLElement[];
    if (!set || items.length < set * 2) return;
    const sets = items.length / set;
    const unit = track.scrollWidth / sets;
    if (!unit) return;
    const needed = Math.ceil((row.clientWidth + unit) / unit);
    const extra = needed - sets / 2;
    if (extra <= 0) return;
    const half = items.length / 2;
    const proto = items.slice(0, set).map((el) => {
      const c = el.cloneNode(true) as HTMLElement;
      c.setAttribute("aria-hidden", "true");
      c.querySelector("img")?.setAttribute("alt", "");
      return c;
    });
    const batch = () => {
      const frag = document.createDocumentFragment();
      for (let i = 0; i < extra; i++) proto.forEach((c) => frag.appendChild(c.cloneNode(true)));
      return frag;
    };
    track.insertBefore(batch(), items[half]);
    track.appendChild(batch());
  };

  /*
    A calm, constant drift in pixels per second, whatever the track length
    (the fill above makes tracks longer on wide screens; the pace stays put).
  */
  const PX_PER_SEC = { left: 26, right: 22 };
  const loopDuration = (track: HTMLElement, reverse: boolean) =>
    Math.max(20, track.scrollWidth / 2 / (reverse ? PX_PER_SEC.right : PX_PER_SEC.left));

  // Read where the CSS loops are, then switch them off (.is-gsap) before GSAP
  // touches the tracks, so it doesn't adopt a keyframe offset as its own x.
  const starts = rows.map((row) => {
    const track = row.querySelector<HTMLElement>(".logo-carousel-track");
    return track ? cssProgress(track) : 0;
  });
  section.classList.add("is-gsap");
  scope.add(() => section.classList.remove("is-gsap"));

  const loops = rows.flatMap((row, i) => {
    const track = row.querySelector<HTMLElement>(".logo-carousel-track");
    if (!track) return [];
    // Every logo decoded up front: off-screen copies must not show up blank.
    track.querySelectorAll("img").forEach((img) => { img.loading = "eager"; });
    fill(row, track);
    const reverse = row.classList.contains("logo-carousel-row--right");
    const progress = starts[i];
    gsap.set(track, { x: 0, xPercent: 0 });
    const tween = gsap.fromTo(track, { xPercent: reverse ? -50 : 0 }, { xPercent: reverse ? 0 : -50, duration: loopDuration(track, reverse), ease: "none", repeat: -1 });
    tween.progress(progress);
    return [{ row, track, reverse, tween, speed: { value: 1 } }];
  });

  /*
    Hover / touch / focus on any logo row glides it to a stop and back.
    Stopping: "power2.out" over 1.6s eases off the moment the cursor lands
    and settles softly at zero (the row drifts only ~20px while braking).
    Resuming: "sine.inOut" over 2.4s so it gathers speed gradually.
    `overwrite` continues from the current speed, so quick in/out never snaps.
  */
  loops.forEach(({ row, speed }) => {
    const ease = (value: number) => gsap.to(speed, value
      ? { value, duration: 2.4, ease: "sine.inOut", overwrite: true }
      : { value, duration: 1.6, ease: "power2.out", overwrite: true });
    scope.on(row, "mouseenter", () => ease(0));
    scope.on(row, "mouseleave", () => ease(1));
    scope.on(row, "focusin", () => ease(0));
    scope.on(row, "focusout", () => ease(1));
    scope.on(row, "touchstart", () => ease(0), { passive: true });
    scope.on(row, "touchend", () => ease(1), { passive: true });
    scope.on(row, "touchcancel", () => ease(1), { passive: true });
  });

  // Scrolling past the section gives the logos a gentle nudge (at most +60%).
  const boost = { value: 1 };
  const tick = () => loops.forEach(({ tween, speed }) => tween.timeScale(speed.value * boost.value));
  gsap.ticker.add(tick);
  scope.add(() => gsap.ticker.remove(tick));
  const setPlaying = (on: boolean) => loops.forEach(({ tween }) => (on ? tween.resume() : tween.pause()));
  const visibility = ScrollTrigger.create({
    trigger: section,
    start: "top bottom",
    end: "bottom top",
    onToggle: (self: { isActive: boolean }) => setPlaying(self.isActive),
    onUpdate: (self: { getVelocity(): number }) => {
      const v = Math.min(Math.abs(self.getVelocity()) / 4000, 0.6);
      if (v < 0.05) return;
      gsap.to(boost, {
        value: 1 + v, duration: 0.6, ease: "sine.out", overwrite: true,
        onComplete: () => { gsap.to(boost, { value: 1, duration: 1.8, ease: "sine.inOut", overwrite: true }); },
      });
    },
  });
  if (!visibility.isActive) setPlaying(false);

  // Wider window or zoom-out later: top the tracks up again (xPercent keeps the loop position).
  let resizeTimer = 0;
  scope.on(window, "resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => loops.forEach(({ row, track, reverse, tween }) => {
      fill(row, track);
      tween.duration(loopDuration(track, reverse));
    }), 200);
  });
  scope.add(() => window.clearTimeout(resizeTimer));
}

/**
 * Entrance for the "Trusted Collaborations" section: header, labels and the
 * two logo rows rise and fade in as they reach the viewport. Only opacity and
 * transform change (one composited layer per block, no blur filter, no
 * per-logo tweens), so it costs nothing while the page scrolls. The CSS lives
 * in logo-showcase.css under `.sp-armed`; without this script, or when the
 * section is already on screen, nothing is ever hidden.
 */
export function sponsorReveal(scope: Scope) {
  const section = document.getElementById("research-sponsors");
  if (!section || !("IntersectionObserver" in window)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (section.getBoundingClientRect().top < window.innerHeight * 0.9) return;
  const items = Array.from(section.querySelectorAll<HTMLElement>("[data-sp-in]"));
  if (!items.length) return;
  section.classList.add("sp-armed");
  scope.add(() => {
    section.classList.remove("sp-armed");
    items.forEach((el) => { el.classList.remove("is-in"); el.style.transitionDelay = ""; });
  });
  const io = scope.observe(new IntersectionObserver((entries) => {
    // Blocks that arrive together cascade 90ms apart, in page order.
    entries
      .filter((e) => e.isIntersecting)
      .map((e) => e.target as HTMLElement)
      .sort((a, b) => items.indexOf(a) - items.indexOf(b))
      .forEach((el, i) => {
        el.style.transitionDelay = `${i * 90}ms`;
        el.classList.add("is-in");
        io.unobserve(el);
      });
  }, { rootMargin: "0px 0px -12% 0px" }));
  items.forEach((el) => io.observe(el));
}
