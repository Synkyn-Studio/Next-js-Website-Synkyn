/*
  Home hero: background video loop, the hero "in-view"
  class (main.js) and the SHOWREEL modal with custom controls (index.html).
*/

import type { Scope } from "@/lib/runtime/scope";
import { loadVimeoApi } from "@/lib/runtime/vendors";

/* eslint-disable @typescript-eslint/no-explicit-any */

/*
  Background loop, served from public/videos in four sizes. HeroSection renders
  the smallest; the others are larger files of the same 11.2s cut.
*/
const HERO_SIZES = [
  { src: "/videos/hero-360.mp4", bytes: 752_000 },
  { src: "/videos/hero-480.mp4", bytes: 1_228_000 },
  { src: "/videos/hero-720.mp4", bytes: 2_937_000 },
  { src: "/videos/hero-1080.mp4", bytes: 6_693_000 },
];
/** A size may be skipped when a larger one should arrive within this many seconds. */
const HERO_PATIENCE_S = 6;

/**
 * Home's background video: starts at 360p, then climbs to 1080p as fast as the
 * connection allows, without ever interrupting the picture. A sharper version
 * downloads completely while the current one keeps playing, is started out of
 * sight, lined up to the same frame, and only then faded in on top.
 *
 * Events: `synkyn:heroready` on the first moving frame, `synkyn:herosettled`
 * when the last size is in (other videos on Home wait for these).
 */
export function heroBackgroundVideo(scope: Scope) {
  const wrap = document.querySelector<HTMLElement>(".hero-video-bg");
  const base = wrap?.querySelector<HTMLVideoElement>("video.hero-bg-video");
  if (!wrap || !base) return;
  const announce = (name: string) => { try { document.dispatchEvent(new CustomEvent(name)); } catch { /* noop */ } };

  const poster = wrap.querySelector<HTMLImageElement>(".hero-video-poster");
  if (poster) {
    scope.on(poster, "error", () => { poster.style.display = "none"; }, { once: true });
    if (poster.complete && poster.naturalWidth === 0) poster.style.display = "none";
  }

  // Reduced motion: the still frame only (home.css hides the video).
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    base.pause();
    announce("synkyn:herosettled");
    return;
  }

  let live = base; // the video on show
  let holding = true; // the first seconds are still loading
  let inView = true;
  let retries = 0;
  let retryTimer: number | null = null;
  const wanted = () => scope.alive && inView && !document.hidden;

  /* ---------- Keeping it running ---------- */
  const tryPlay = () => { if (wanted() && !holding && live.paused) live.play().catch(retrySoon); };
  // 0.4s, 0.8s, 1.6s … up to six tries; playing, returning to the hero or a tap starts the count again.
  const retrySoon = () => {
    if (!wanted() || holding || retries >= 6) return;
    scope.clearTimeout(retryTimer);
    retryTimer = scope.timeout(tryPlay, 400 * 2 ** retries);
    retries += 1;
  };
  let download: AbortController | null = null;
  const sync = () => {
    retries = 0;
    if (wanted()) tryPlay();
    else {
      live.pause();
      // Out of sight: leave the connection to whatever is on screen. climb() starts again on return.
      if (!inView) download?.abort();
    }
  };
  const watch = (v: HTMLVideoElement) => {
    scope.on(v, "playing", () => { retries = 0; });
    scope.on(v, "pause", () => { if (v === live) retrySoon(); });
  };

  /* ---------- First frame ---------- */
  // The poster stays up until the video really moves, and for good if it never may (Low Power Mode).
  let started = false;
  /*
    Browsers start playing on very little data, which stuttered for the first few
    seconds at 3 Mbps and below. The video is held at its first frame (the poster
    shows the same one) until 5s are loaded, or 8s have gone by.
  */
  const loaded = () => (base.buffered.length ? base.buffered.end(base.buffered.length - 1) : 0);
  // Safari's engine can stop loading (or reporting it) early, above all while paused: a playable
  // video whose loading has not moved for 0.6s is as ready as it will get.
  let seen = -1;
  let seenAt = 0;
  const loadedTo = (seconds: number) => {
    const now = performance.now();
    if (loaded() !== seen) { seen = loaded(); seenAt = now; }
    return seen >= seconds || (base.readyState >= 3 && now - seenAt > 600);
  };
  const letGo = () => {
    if (!holding) return;
    holding = false;
    scope.clearInterval(holdTimer);
    tryPlay();
  };
  const holdFrom = performance.now();
  const hold = () => {
    if (!holding) return;
    if (loadedTo(5) || performance.now() - holdFrom > 8000) { letGo(); return; }
    // Paused only once it has begun: iPhones load nothing until then.
    if (!base.paused && base.readyState >= 2) { base.pause(); if (base.currentTime > 0) base.currentTime = 0; }
  };
  const holdTimer = scope.interval(hold, 100);
  const reveal = () => {
    if (started || holding || base.paused || base.currentTime <= 0) return;
    started = true;
    wrap.classList.add("is-playing");
    announce("synkyn:heroready");
    void climb();
  };

  /* ---------- Sharper versions ---------- */
  const pause = (ms: number) => new Promise<void>((resolve) => { scope.timeout(resolve, ms); });
  const until = async (test: () => boolean, ms: number) => {
    const end = performance.now() + ms;
    while (scope.alive && !test() && performance.now() < end) await pause(50);
    return scope.alive && test();
  };
  const event = (v: HTMLVideoElement, name: string, ms: number) => new Promise<boolean>((resolve) => {
    scope.on(v, name, () => resolve(true), { once: true });
    scope.timeout(() => resolve(false), ms);
  });
  const urls = new Set<string>();
  const extras = new Set<HTMLVideoElement>();
  const discard = (v: HTMLVideoElement) => {
    const url = v.src;
    v.pause();
    v.removeAttribute("src");
    v.load();
    // The first video belongs to React and stays in the page, empty.
    if (v === base) v.classList.remove("is-live");
    else { v.remove(); extras.delete(v); }
    if (urls.delete(url)) URL.revokeObjectURL(url);
  };
  scope.add(() => {
    download?.abort();
    extras.forEach(discard);
    urls.forEach((u) => URL.revokeObjectURL(u));
    wrap.classList.remove("is-playing");
  });

  /** Puts `next` on the same frame as the live video, out of sight. False if it could not. */
  const align = async (next: HTMLVideoElement, tolerance: number) => {
    const length = live.duration;
    // Room to seek, start and fade before the loop point.
    if (!(await until(() => wanted() && !live.paused && live.currentTime > 0.1 && live.currentTime < length - 2.2, 20000))) return false;
    const seeked = event(next, "seeked", 4000);
    next.currentTime = live.currentTime + 0.3;
    if (!(await seeked)) return false;
    await until(() => live.currentTime >= next.currentTime, 1000);
    try { await next.play(); } catch { return false; }
    // Any remaining offset is closed by running slightly fast or slow (a frame is 42ms).
    const end = performance.now() + 2500;
    let gap = 1;
    while (wanted() && performance.now() < end) {
      gap = live.currentTime - next.currentTime;
      if (Math.abs(gap) < 0.015 && next.currentTime > 0) break;
      next.playbackRate = 1 + Math.max(-0.4, Math.min(0.4, gap * 4));
      await new Promise<void>((resolve) => { scope.raf(() => resolve()); });
    }
    next.playbackRate = 1;
    return wanted() && Math.abs(gap) < tolerance;
  };

  const show = async (blob: Blob, file: string) => {
    const next = document.createElement("video");
    const url = URL.createObjectURL(blob);
    urls.add(url);
    extras.add(next);
    next.className = "hero-bg-video";
    next.muted = true;
    next.defaultMuted = true;
    next.loop = true;
    next.playsInline = true;
    next.setAttribute("playsinline", "");
    next.disablePictureInPicture = true;
    next.disableRemotePlayback = true;
    next.tabIndex = -1;
    next.preload = "auto";
    wrap.appendChild(next);
    const open = (src: string, ms: number) => {
      const usable = event(next, "canplay", ms);
      next.src = src;
      return Promise.race([usable, event(next, "error", ms).then(() => false)]);
    };
    // From memory, so it cannot stall; a browser that refuses that gets the file itself, by now in its cache.
    let usable = await open(url, 5000);
    if (!usable && scope.alive) {
      urls.delete(url);
      URL.revokeObjectURL(url);
      usable = await open(file, 15000);
    }
    if (!scope.alive) return false;
    if (!usable) { discard(next); return false; }
    for (let i = 0; i < 4 && scope.alive; i += 1) {
      // Within a frame; the last tries accept two or three, which the fade still hides.
      if (!(await align(next, i < 2 ? 0.045 : 0.12))) { next.pause(); await pause(300); continue; }
      const old = live;
      live = next;
      watch(next);
      next.classList.add("is-live");
      await pause(700); // the fade (home.css), with the old one still running underneath
      if (scope.alive) discard(old);
      return true;
    }
    if (scope.alive) discard(next);
    return false;
  };

  let climbing = false;
  const climb = async () => {
    if (climbing) return;
    climbing = true;
    // Never compete with the video on show: let it finish loading first (Safari may stop early, hence the limit).
    await until(() => loadedTo(base.duration - 0.3), 8000);
    const saveData = !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const top = saveData ? 1 : HERO_SIZES.length - 1;
    // Bytes per second, from the first video's own download where the browser tells.
    const entry = performance.getEntriesByName(new URL(HERO_SIZES[0].src, location.href).href).pop() as PerformanceResourceTiming | undefined;
    let speed = entry && entry.transferSize > 100_000 && entry.responseEnd > entry.requestStart
      ? entry.transferSize / ((entry.responseEnd - entry.requestStart) / 1000) : 0;
    let size = 0;
    let failures = 0;
    while (scope.alive && size < top && failures < 4) {
      if (!wanted()) { await pause(400); continue; }
      let next = size + 1;
      while (next < top && HERO_SIZES[next + 1].bytes / speed < HERO_PATIENCE_S) next += 1;
      const job = new AbortController();
      download = job;
      let blob: Blob | null = null;
      const from = performance.now();
      try {
        const res = await fetch(HERO_SIZES[next].src, { signal: job.signal });
        if (res.ok) blob = await res.blob();
      } catch { /* aborted or offline */ }
      download = null;
      if (!scope.alive) return;
      if (!blob) {
        if (!job.signal.aborted) { failures += 1; await pause(3000); }
        continue;
      }
      speed = blob.size / ((performance.now() - from) / 1000);
      if (await show(blob, HERO_SIZES[next].src)) size = next;
      else failures += 1;
    }
    if (scope.alive) announce("synkyn:herosettled");
  };

  /* ---------- Wiring ---------- */
  // A remount (React development mode) can find the first video already emptied.
  if (!base.getAttribute("src")) { base.src = HERO_SIZES[0].src; base.classList.add("is-live"); }
  base.muted = true;
  watch(base);
  scope.on(base, "playing", reveal);
  scope.on(base, "timeupdate", reveal);
  scope.on(document, "visibilitychange", sync);
  scope.on(window, "pageshow", sync);
  // Where autoplay is refused, the visitor's first tap or key press may allow it.
  const onGesture = () => { retries = 0; tryPlay(); };
  for (const type of ["pointerup", "keydown"]) scope.on(document, type, onGesture, { passive: true });
  if ("IntersectionObserver" in window) {
    scope.observe(new IntersectionObserver((entries) => {
      inView = entries[entries.length - 1].isIntersecting;
      sync();
    }, { threshold: 0.05 })).observe(wrap);
  }
  // Once it has played it may never be left standing, whatever stopped it.
  scope.interval(() => { if (started) tryPlay(); }, 2000);
  hold();
  reveal();
}

/** main.js — toggles `in-view` on #hero. */
export function heroInView(scope: Scope) {
  const hero = document.getElementById("hero");
  if (!hero) return;
  scope.observe(new IntersectionObserver((entries) => {
    entries.forEach((entry) => hero.classList.toggle("in-view", entry.isIntersecting));
  }, { threshold: 0.1 })).observe(hero);
}

/** index.html — SHOWREEL modal: FLIP open/close, custom Vimeo controls. */
export function showreelModal(scope: Scope) {
  const videoModal = document.getElementById("video-modal");
  const modalContent = document.getElementById("modal-content");
  const backdrop = document.getElementById("modal-backdrop");
  const iframe = document.getElementById("modal-video") as HTMLIFrameElement | null;
  const closeBtn = document.getElementById("modal-close-btn");
  const opener = document.getElementById("hero-how-it-works-btn");
  const mobileOpener = document.getElementById("hero-showreel-mobile");
  const navbar = document.querySelector<HTMLElement>(".header-two");
  const thumbIframe = document.getElementById("hero-thumbnail-video") as HTMLIFrameElement | null;
  const vTitle = document.getElementById("v-title");

  /*
    The thumbnail player starts once the hero background has reached its sharpest
    version (or after 12s), so the full-screen video gets the connection first.
    Its still frame shows until then.
  */
  let thumbStarted = false;
  const startThumb = () => {
    // Hidden on phones (the button replaces the card): never stream the preview there.
    if (thumbStarted || !thumbIframe || thumbIframe.offsetParent === null) return;
    thumbStarted = true;
    if (!thumbIframe.src && thumbIframe.getAttribute("data-src")) thumbIframe.src = thumbIframe.getAttribute("data-src")!;
    // Fade the preview in over its still frame on the first played frame.
    loadVimeoApi().then(() => {
      const p = getThumbPlayer();
      if (!p) return;
      const show = () => thumbIframe.classList.add("is-playing");
      p.on("playing", show);
      p.on("timeupdate", show);
    }).catch(() => undefined);
  };
  scope.on(document, "synkyn:herosettled", startThumb, { once: true });
  scope.timeout(startThumb, 12000);
  if (!videoModal || !modalContent || !iframe || !backdrop) return;

  // The modal is moved under <body> when opened; put it back before React
  // unmounts the page so the tree it owns is intact.
  const homeParent = videoModal.parentNode;
  const homeNext = videoModal.nextSibling;
  scope.add(() => {
    if (homeParent && videoModal.parentNode !== homeParent) homeParent.insertBefore(videoModal, homeNext && homeNext.parentNode === homeParent ? homeNext : null);
  });

  let thumbPlayer: any = null;
  const getThumbPlayer = () => {
    if (thumbPlayer) return thumbPlayer;
    if (!thumbIframe) return null;
    if (!thumbIframe.src && thumbIframe.getAttribute("data-src")) thumbIframe.src = thumbIframe.getAttribute("data-src")!;
    if (!(window.Vimeo && window.Vimeo.Player)) return null;
    thumbPlayer = new window.Vimeo.Player(thumbIframe);
    thumbPlayer.setLoop(true).catch(() => undefined);
    thumbPlayer.setMuted(true).catch(() => undefined);
    return thumbPlayer;
  };

  const playBtn = document.getElementById("v-play");
  const muteBtn = document.getElementById("v-mute");
  const fsBtn = document.getElementById("v-fs");
  const progress = document.getElementById("v-progress");
  const playedEl = document.getElementById("v-played");
  const bufferEl = document.getElementById("v-buffered");
  const thumbEl = document.getElementById("v-thumb");
  const timeEl = document.getElementById("v-time");
  const clickLayer = document.getElementById("v-click");
  const controls = document.getElementById("v-controls");

  const IC = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4.5" width="4.2" height="15" rx="1"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1"/></svg>',
    vol: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
    mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>',
    fs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3"/></svg>',
    fsExit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3a1 1 0 0 0 1-1V4M20 8h-3a1 1 0 0 1-1-1V4M4 16h3a1 1 0 0 1 1 1v3M20 16h-3a1 1 0 0 0-1 1v3"/></svg>',
  };

  let player: any = null, duration = 0, isPlaying = false, isMuted = false, scrubbing = false;
  const fmt = (t: number) => { if (!isFinite(t) || t < 0) t = 0; const m = Math.floor(t / 60), s = Math.floor(t % 60); return m + ":" + (s < 10 ? "0" + s : s); };
  const renderTime = (cur: number) => { if (timeEl) timeEl.innerHTML = fmt(cur) + "&nbsp;/&nbsp;" + fmt(duration); };
  const setPlayed = (frac: number) => {
    frac = Math.max(0, Math.min(1, frac || 0));
    if (playedEl) playedEl.style.width = frac * 100 + "%";
    if (thumbEl) thumbEl.style.left = frac * 100 + "%";
    if (progress) progress.setAttribute("aria-valuenow", String(Math.round(frac * 100)));
  };
  const setPlayIcon = () => { if (playBtn) { playBtn.innerHTML = isPlaying ? IC.pause : IC.play; playBtn.setAttribute("aria-label", isPlaying ? "Pause" : "Play"); } };
  const setMuteIcon = () => { if (muteBtn) { muteBtn.innerHTML = isMuted ? IC.mute : IC.vol; muteBtn.setAttribute("aria-label", isMuted ? "Unmute" : "Mute"); } };
  const fsElement = () => document.fullscreenElement || (document as any).webkitFullscreenElement;
  const setFsIcon = () => { if (fsBtn) fsBtn.innerHTML = fsElement() ? IC.fsExit : IC.fs; };
  setPlayIcon(); setMuteIcon(); setFsIcon(); renderTime(0);

  const ensurePlayer = () => {
    if (player) return player;
    if (!iframe.src && iframe.getAttribute("data-src")) iframe.src = iframe.getAttribute("data-src")!;
    if (!(window.Vimeo && window.Vimeo.Player)) return null;
    player = new window.Vimeo.Player(iframe);
    player.setLoop(true).catch(() => undefined);
    player.getDuration().then((d: number) => { duration = d || 0; renderTime(0); }).catch(() => undefined);
    player.on("loaded", () => { player.getDuration().then((d: number) => { duration = d || 0; renderTime(0); }).catch(() => undefined); });
    player.on("timeupdate", (data: any) => { if (scrubbing) return; duration = data.duration || duration; setPlayed(data.percent); renderTime(data.seconds); });
    player.on("progress", (data: any) => { if (bufferEl) bufferEl.style.width = (data.percent || 0) * 100 + "%"; });
    player.on("play", () => { isPlaying = true; setPlayIcon(); });
    player.on("pause", () => { isPlaying = false; setPlayIcon(); });
    player.on("ended", () => { isPlaying = false; setPlayIcon(); });
    return player;
  };
  scope.add(() => {
    // See heroBackgroundVideo: destroy() removes the iframe, so only do it
    // once React has already detached the page.
    for (const [p, el] of [[player, iframe], [thumbPlayer, thumbIframe]] as const) {
      if (!p) continue;
      try {
        if (el && el.isConnected) p.pause?.().catch(() => undefined);
        else p.destroy?.().catch(() => undefined);
      } catch { /* player already gone */ }
    }
  });

  const togglePlay = () => { const p = ensurePlayer(); if (!p) return; if (isPlaying) p.pause().catch(() => undefined); else p.play().catch(() => undefined); };
  if (playBtn) scope.on(playBtn, "click", (e: MouseEvent) => { e.stopPropagation(); togglePlay(); });
  if (clickLayer) scope.on(clickLayer, "click", (e: MouseEvent) => { e.stopPropagation(); togglePlay(); });
  // "Replay Video" in the right-click menu (behaviors/context-menu.ts).
  scope.on(videoModal, "sk:replay", () => { const p = ensurePlayer(); if (p) p.setCurrentTime(0).then(() => p.play()).catch(() => undefined); });
  if (muteBtn) scope.on(muteBtn, "click", (e: MouseEvent) => {
    e.stopPropagation();
    const p = ensurePlayer(); if (!p) return;
    isMuted = !isMuted;
    p.setMuted(isMuted).catch(() => undefined);
    if (!isMuted) p.setVolume(1).catch(() => undefined);
    setMuteIcon();
  });

  const seekFromEvent = (e: PointerEvent | TouchEvent) => {
    if (!progress) return;
    const p = ensurePlayer();
    const rect = progress.getBoundingClientRect();
    const cx = "touches" in e && e.touches && e.touches[0] ? e.touches[0].clientX : (e as PointerEvent).clientX;
    const frac = Math.max(0, Math.min(1, (cx - rect.left) / rect.width));
    setPlayed(frac); renderTime(frac * duration);
    if (p && duration) p.setCurrentTime(frac * duration).catch(() => undefined);
  };
  if (progress) {
    scope.on(progress, "pointerdown", (e: PointerEvent) => { scrubbing = true; progress.classList.add("scrubbing"); try { progress.setPointerCapture(e.pointerId); } catch { /* noop */ } seekFromEvent(e); });
    scope.on(progress, "pointermove", (e: PointerEvent) => { if (scrubbing) seekFromEvent(e); });
    scope.on(progress, "pointerup", (e: PointerEvent) => { if (scrubbing) seekFromEvent(e); scrubbing = false; progress.classList.remove("scrubbing"); });
    scope.on(progress, "pointercancel", () => { scrubbing = false; progress.classList.remove("scrubbing"); });
    scope.on(progress, "keydown", (e: KeyboardEvent) => {
      const p = ensurePlayer(); if (!p || !duration) return;
      p.getCurrentTime().then((cur: number) => {
        if (e.key === "ArrowRight") { p.setCurrentTime(Math.min(duration, cur + 5)); e.preventDefault(); }
        else if (e.key === "ArrowLeft") { p.setCurrentTime(Math.max(0, cur - 5)); e.preventDefault(); }
      }).catch(() => undefined);
    });
  }

  const toggleFS = () => {
    const d = document as any;
    const fs = document.fullscreenElement || d.webkitFullscreenElement || d.mozFullScreenElement || d.msFullscreenElement;
    if (fs) {
      const exitFS = document.exitFullscreen || d.webkitExitFullscreen || d.mozCancelFullScreen || d.msExitFullscreen;
      if (exitFS) exitFS.call(document);
    } else {
      const el = modalContent as any;
      const reqFS = el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen || el.msRequestFullscreen;
      if (reqFS) reqFS.call(el);
      else { const p = ensurePlayer(); if (p && p.requestFullscreen) p.requestFullscreen().catch(() => undefined); }
    }
  };
  if (fsBtn) scope.on(fsBtn, "click", (e: MouseEvent) => { e.stopPropagation(); toggleFS(); });
  scope.on(document, "fullscreenchange", setFsIcon);
  scope.on(document, "webkitfullscreenchange", setFsIcon);

  let hideT: number | null = null;
  const showControls = () => {
    if (controls) controls.classList.remove("hidden-ui");
    if (vTitle) vTitle.classList.remove("hidden-ui");
    scope.clearTimeout(hideT);
    hideT = scope.timeout(() => {
      if (isPlaying && !scrubbing) {
        if (controls) controls.classList.add("hidden-ui");
        if (vTitle) vTitle.classList.add("hidden-ui");
      }
    }, 2800);
  };
  ["mousemove", "pointerdown", "touchstart"].forEach((ev) => scope.on(modalContent, ev, showControls, { passive: true }));

  let isAnimating = false, scrollY = 0;
  const DUR = 450, CLOSE_DUR = 780, SETTLE = 230;
  const FILM = "cubic-bezier(.76,0,.24,1)";
  const bodyStyle = document.body.style, htmlStyle = document.documentElement.style;
  const lockScroll = () => {
    if (window.lenis) window.lenis.stop();
    scrollY = window.scrollY || document.documentElement.scrollTop;
    bodyStyle.position = "fixed"; bodyStyle.top = "-" + scrollY + "px"; bodyStyle.left = "0"; bodyStyle.right = "0"; bodyStyle.width = "100%"; bodyStyle.overflow = "hidden";
    htmlStyle.overflow = "hidden";
  };
  const unlockScroll = () => {
    bodyStyle.position = ""; bodyStyle.top = ""; bodyStyle.left = ""; bodyStyle.right = ""; bodyStyle.width = ""; bodyStyle.overflow = "";
    htmlStyle.overflow = "";
    window.scrollTo(0, scrollY);
    if (window.lenis) { window.lenis.scrollTo(scrollY, { immediate: true }); window.lenis.start(); }
  };

  const openVideoModal = () => {
    if (isAnimating) return; isAnimating = true;
    if (videoModal.parentNode !== document.body) document.body.appendChild(videoModal);
    lockScroll();
    videoModal.classList.remove("hidden");
    videoModal.classList.add("is-open");
    const p = ensurePlayer();
    if (p) {
      p.setMuted(false).catch(() => undefined);
      p.setVolume(1).catch(() => undefined);
      isMuted = false; setMuteIcon();
      p.play().catch(() => undefined);
      const tpOpen = thumbStarted ? getThumbPlayer() : null;
      if (tpOpen) {
        tpOpen.getCurrentTime().then((t: number) => { p.setCurrentTime(t || 0).catch(() => undefined); tpOpen.pause().catch(() => undefined); })
          .catch(() => { p.setCurrentTime(0).catch(() => undefined); tpOpen.pause().catch(() => undefined); });
      } else p.setCurrentTime(0).catch(() => undefined);
    }
    if (navbar) {
      navbar.style.transition = "opacity .4s ease, filter .4s ease";
      navbar.style.filter = "blur(10px)";
      navbar.style.opacity = "0";
      navbar.style.pointerEvents = "none";
    }
    const visibleOpener = opener && opener.offsetParent !== null ? opener : null;
    const startRect = visibleOpener ? visibleOpener.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
    const finalRect = modalContent.getBoundingClientRect();
    const tx = startRect.left + startRect.width / 2 - (finalRect.left + finalRect.width / 2);
    const ty = startRect.top + startRect.height / 2 - (finalRect.top + finalRect.height / 2);
    const sx = visibleOpener && finalRect.width > 0 ? startRect.width / finalRect.width : 0.28;
    const sy = visibleOpener && finalRect.height > 0 ? startRect.height / finalRect.height : 0.28;
    modalContent.style.transition = "none";
    modalContent.style.transform = "translate(" + tx + "px, " + ty + "px) scale(" + sx + ", " + sy + ")";
    modalContent.style.opacity = "0";
    if (window.innerWidth >= 640) modalContent.style.borderRadius = "16px";
    void videoModal.offsetHeight;
    scope.raf(() => {
      backdrop.style.opacity = "1";
      if (closeBtn) { closeBtn.style.transition = "opacity 0.3s ease " + DUR / 2 + "ms"; closeBtn.style.opacity = "1"; }
      modalContent.style.transition = "transform " + DUR + "ms cubic-bezier(0.22, 1, 0.36, 1), opacity " + DUR + "ms ease, border-radius " + DUR + "ms ease";
      modalContent.style.transform = "translate(0, 0) scale(1, 1)";
      modalContent.style.opacity = "1";
      if (window.innerWidth < 640) modalContent.style.borderRadius = "0px";
    });
    scope.timeout(() => {
      isAnimating = false;
      showControls();
      const pp = ensurePlayer();
      if (pp) pp.play().catch(() => undefined);
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    }, DUR + 50);
  };

  const closeVideoModal = () => {
    if (isAnimating) return; isAnimating = true;
    if (fsElement()) (document.exitFullscreen || (document as any).webkitExitFullscreen || (() => undefined)).call(document);
    if (closeBtn) { closeBtn.style.transition = "opacity 0.2s ease"; closeBtn.style.opacity = "0"; }
    if (controls) controls.classList.add("hidden-ui");
    if (vTitle) vTitle.classList.add("hidden-ui");
    if (navbar) { navbar.style.filter = ""; navbar.style.opacity = "1"; navbar.style.pointerEvents = ""; }
    backdrop.style.transition = "opacity " + CLOSE_DUR + "ms ease";
    backdrop.style.opacity = "0";
    const p = ensurePlayer();
    const tpClose = getThumbPlayer();
    if (p) {
      if (tpClose) {
        p.getCurrentTime().then((t: number) => {
          tpClose.setCurrentTime(t || 0).catch(() => undefined);
          tpClose.setMuted(true).catch(() => undefined);
          tpClose.play().catch(() => undefined);
        }).catch(() => { tpClose.play().catch(() => undefined); });
      }
      p.setMuted(true).catch(() => undefined);
    } else if (tpClose) tpClose.play().catch(() => undefined);
    unlockScroll();
    const visibleOpener = opener && opener.offsetParent !== null ? opener : null;
    const startRect = visibleOpener ? visibleOpener.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight * 0.62, width: 0, height: 0 };
    const finalRect = modalContent.getBoundingClientRect();
    const tx = startRect.left + startRect.width / 2 - (finalRect.left + finalRect.width / 2);
    const ty = startRect.top + startRect.height / 2 - (finalRect.top + finalRect.height / 2);
    const sx = finalRect.width > 0 ? startRect.width / finalRect.width : 0.28;
    const sy = finalRect.height > 0 ? startRect.height / finalRect.height : 0.28;
    const landRadius = visibleOpener ? "16px" : "24px";
    scope.raf(() => {
      modalContent.style.transition = "transform " + CLOSE_DUR + "ms " + FILM + ", border-radius " + CLOSE_DUR + "ms " + FILM;
      modalContent.style.transform = "translate(" + tx + "px, " + ty + "px) scale(" + sx + ", " + sy + ")";
      modalContent.style.borderRadius = landRadius;
    });
    scope.timeout(() => {
      modalContent.style.transition = "opacity " + SETTLE + "ms ease";
      modalContent.style.opacity = "0";
    }, CLOSE_DUR);
    scope.timeout(() => {
      videoModal.classList.add("hidden");
      videoModal.classList.remove("is-open");
      modalContent.style.transition = "none";
      modalContent.style.transform = "none";
      modalContent.style.opacity = "1";
      modalContent.style.borderRadius = "";
      backdrop.style.transition = "";
      if (controls) controls.classList.remove("hidden-ui");
      if (vTitle) vTitle.classList.add("hidden-ui");
      const pp = ensurePlayer();
      if (pp) pp.pause().catch(() => undefined);
      isAnimating = false;
      if (visibleOpener) visibleOpener.focus({ preventScroll: true });
    }, CLOSE_DUR + SETTLE + 40);
  };

  window.openVideoModal = openVideoModal;
  window.closeVideoModal = closeVideoModal;
  scope.add(() => {
    if (window.openVideoModal === openVideoModal) delete window.openVideoModal;
    if (window.closeVideoModal === closeVideoModal) delete window.closeVideoModal;
    // Leaving Home with the modal open must not leave the page locked.
    if (videoModal.classList.contains("is-open")) {
      unlockScroll();
      if (navbar) { navbar.style.filter = ""; navbar.style.opacity = "1"; navbar.style.pointerEvents = ""; }
    }
  });

  // Inline onclick handlers of the static markup.
  if (opener) scope.on(opener, "click", () => openVideoModal());
  if (mobileOpener) {
    /*
      Zero-wait open on phones: the player script is fetched once the page is
      idle, and the first touch on the button starts the player loading, so
      by the time the tap lands (and the open animation runs) it is ready.
    */
    const warm = () => { loadVimeoApi().then(() => { ensurePlayer(); }).catch(() => undefined); if (!iframe.src && iframe.getAttribute("data-src")) iframe.src = iframe.getAttribute("data-src")!; };
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    if (mobileOpener.offsetParent !== null) {
      if (ric) ric(() => { loadVimeoApi().catch(() => undefined); }, { timeout: 4000 });
      else scope.timeout(() => { loadVimeoApi().catch(() => undefined); }, 2500);
    }
    scope.on(mobileOpener, "pointerdown", warm, { passive: true });
    scope.on(mobileOpener, "touchstart", warm, { passive: true });
    scope.on(mobileOpener, "click", () => openVideoModal());
  }
  scope.on(videoModal, "click", (e: MouseEvent) => { if (e.target === videoModal) closeVideoModal(); });
  scope.on(backdrop, "click", () => closeVideoModal());
  if (closeBtn) scope.on(closeBtn, "click", () => closeVideoModal());

  scope.on(document, "keydown", (e: KeyboardEvent) => {
    if (e.key === "Escape" && !videoModal.classList.contains("hidden")) closeVideoModal();
  });
}

/*
  Hero services: one label at a time, scrolling up every 1.3s (styles: the
  "Hero services" block at the end of pages/home/home.css). The scroll itself
  is a CSS transform transition; this only moves the classes. It only runs
  while the hero is on screen and the tab is visible, and starts once the
  loader opens so the first labels aren't spent behind it.
*/
const SERVICE_SWAP_MS = 1300;

export function heroServiceRotator(scope: Scope) {
  const items = Array.from(document.querySelectorAll<HTMLElement>("#hero .hero-rotator__item"));
  const hero = document.getElementById("hero");
  if (items.length < 2 || !hero) return;

  /*
    Mirrors the "Less Syn / More Kyn" heading on its left: same band, same
    line spacing, same font size (home.css reads these variables).
    - --hero-brand-fs: the heading's font size (labels use it as is)
    - --hero-label-lh: the heading's line pitch, so a two-line label's lines
      sit level with "Less Syn" and "More Kyn"
    - --hero-slot-h / --hero-slot-offset: a window two lines tall, centred on
      the heading, so one-line labels sit centred between its two lines
    - --hero-rotator-scale: 1, lowered only if a label would otherwise need
      more than two lines (very narrow phones)
    Measured from layout boxes (offsetTop, and elements the intro does not
    transform), so the intro and scroll-out animations don't skew it.
  */
  const brand = hero.querySelector<HTMLElement>(".hero-brand");
  const lines = brand ? Array.from(brand.querySelectorAll<HTMLElement>(":scope > span")) : [];
  const slot = hero.querySelector<HTMLElement>(".hero-rotator");
  const list = hero.querySelector<HTMLElement>(".hero-services-list");
  if (brand && slot && list && lines.length >= 2) {
    const lineCount = (el: HTMLElement) => {
      const text = el.firstChild;
      if (!text) return 1;
      const range = document.createRange();
      range.selectNodeContents(el);
      const tops = new Set(Array.from(range.getClientRects()).map((r) => Math.round(r.top)));
      return tops.size || 1;
    };
    const measure = () => {
      const fs = parseFloat(getComputedStyle(brand).fontSize);
      const pitch = lines[1].offsetTop - lines[0].offsetTop || fs * 1.1;
      const bs = getComputedStyle(brand);
      hero.style.setProperty("--hero-brand-fs", `${fs}px`);
      // Same weight and tracking as the heading, whatever the stylesheets resolve them to.
      hero.style.setProperty("--hero-brand-fw", bs.fontWeight);
      hero.style.setProperty("--hero-brand-ls", `${parseFloat(bs.letterSpacing) / fs || -0.04}em`);
      hero.style.setProperty("--hero-label-lh", `${pitch}px`);
      hero.style.setProperty("--hero-slot-h", `${pitch * 2}px`);
      let scale = 1;
      hero.style.setProperty("--hero-rotator-scale", String(scale));
      while (scale > 0.6 && items.some((el) => lineCount(el) > 2)) {
        scale = +(scale - 0.03).toFixed(2);
        hero.style.setProperty("--hero-rotator-scale", String(scale));
      }
      const b = brand.getBoundingClientRect();
      const l = list.getBoundingClientRect();
      const center = b.top + b.height / 2 - l.top;
      hero.style.setProperty("--hero-slot-offset", `${center - pitch}px`);
    };
    let queued = false;
    const queue = () => { if (!queued) { queued = true; scope.raf(() => { queued = false; measure(); }); } };
    measure();
    if ("ResizeObserver" in window) scope.observe(new ResizeObserver(queue)).observe(brand);
    scope.on(window, "resize", queue, { passive: true });
    if (document.fonts) document.fonts.ready.then(queue, () => undefined);
    scope.on(document, "synkyn:loaderdone", queue);
    scope.add(() => ["--hero-brand-fs", "--hero-brand-fw", "--hero-brand-ls", "--hero-label-lh", "--hero-slot-h", "--hero-slot-offset", "--hero-rotator-scale"].forEach((v) => hero.style.removeProperty(v)));
  }

  let index = Math.max(0, items.findIndex((el) => el.classList.contains("is-active")));
  let timer = 0;
  let inView = true;
  let ready = !document.documentElement.classList.contains("show-loader");

  // Puts a label just under the window instantly (no transition), so it can
  // only ever travel upward through the window.
  const park = (el: HTMLElement) => {
    el.classList.add("is-resetting");
    el.classList.remove("is-leaving", "is-active");
    void el.offsetHeight;
    el.classList.remove("is-resetting");
  };
  const swap = () => {
    const prev = items[index];
    index = (index + 1) % items.length;
    const next = items[index];
    if (next.classList.contains("is-leaving")) park(next);
    prev.classList.remove("is-active");
    prev.classList.add("is-leaving");
    next.classList.add("is-active");
    // Once it has scrolled out the top, park it back under the window without
    // animating, ready for its next turn.
    scope.timeout(() => { if (!prev.classList.contains("is-active")) park(prev); }, 650);
  };
  const stop = () => { if (timer) { window.clearInterval(timer); timer = 0; } };
  const sync = () => {
    const run = ready && inView && !document.hidden;
    if (run && !timer) timer = scope.interval(swap, SERVICE_SWAP_MS);
    else if (!run) stop();
  };
  scope.add(stop);

  if (!ready) {
    const begin = () => { ready = true; sync(); };
    if (document.documentElement.classList.contains("loader-open")) begin();
    scope.on(document, "synkyn:loaderopen", begin);
    scope.on(document, "synkyn:loaderdone", begin);
    scope.timeout(begin, 4500); // a loader that never reports must not freeze the labels
  }
  if ("IntersectionObserver" in window) {
    scope.observe(new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); })).observe(hero);
  }
  scope.on(document, "visibilitychange", sync);
  sync();
}
