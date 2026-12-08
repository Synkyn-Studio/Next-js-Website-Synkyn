/*
  Home hero: background Vimeo loop (assets/hero-video.js), the hero "in-view"
  class (main.js) and the SHOWREEL modal with custom controls (index.html).
*/

import type { Scope } from "@/lib/runtime/scope";
import { loadVimeoApi } from "@/lib/runtime/vendors";

/* eslint-disable @typescript-eslint/no-explicit-any */

/** assets/hero-video.js — poster-first reveal, pause off-screen / hidden tab. */
export function heroBackgroundVideo(scope: Scope) {
  const wrap = document.querySelector<HTMLElement>(".hero-video-bg");
  if (!wrap) return;
  const frame = wrap.querySelector<HTMLIFrameElement>(".hero-bg-iframe");
  if (!frame) return;

  let revealed = false;
  const reveal = () => {
    if (revealed) return;
    revealed = true;
    wrap.classList.add("is-playing");
    try { document.dispatchEvent(new CustomEvent("synkyn:vimeoready")); } catch { /* noop */ }
  };

  /*
    Reveal on the first decoded frame, not on the iframe's `load` — `load` and
    `ready` fire while the player is still black, which read as a slow start
    (most visibly in Safari, where HLS start-up takes longest). Until then the
    poster stays up — and it stays up for good if no frame ever plays (Low
    Power Mode, data saver, Vimeo blocked or unreachable). There is no timed
    fallback: revealing a player that is not playing covers the poster with a
    black box and a spinner.
  */
  const boot = () => {
    const onMessage = (e: MessageEvent) => {
      if (!e || !e.data || revealed || e.source !== frame.contentWindow) return;
      try {
        const data = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
        if (data && (data.event === "playing" || data.event === "timeupdate" || data.event === "bufferend")) reveal();
      } catch { /* not JSON */ }
    };
    scope.on(window, "message", onMessage);
    loadVimeoApi().then(() => {
      if (!scope.alive) return;
      const p = getPlayer();
      if (!p) return;
      keepPlaying(p);
      if (revealed) return;
      p.on("playing", reveal);
      p.on("timeupdate", reveal);
      // A player that finished booting before we attached is already running.
      p.getPaused().then((paused: boolean) => { if (!paused) p.getCurrentTime().then((t: number) => { if (t > 0) reveal(); }); }).catch(() => undefined);
    }).catch(() => undefined);
  };
  let player: any = null;
  const getPlayer = () => {
    if (player) return player;
    if (!(window.Vimeo && window.Vimeo.Player) || !frame.src) return null;
    try { player = new window.Vimeo.Player(frame); } catch { return null; }
    return player;
  };
  // Each Vimeo player keeps global `message`/`fullscreenchange` listeners, so
  // it must be destroyed when leaving the page. `destroy()` also removes the
  // iframe, so it only runs once the iframe is really gone from the document
  // (React's StrictMode remount in development keeps it connected).
  scope.add(() => {
    if (!player) return;
    if (frame.isConnected) player.pause?.().catch(() => undefined);
    else player.destroy?.().catch(() => undefined);
  });

  /*
    Keeping it running. The loop should play whenever the hero is on screen in a
    visible tab; a play request can be refused (autoplay policy, Low Power Mode)
    or a stream can stop by itself, so a stopped player is asked again instead of
    being left on a frozen frame.
  */
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let inView = true;
  let retries = 0;
  let retryTimer: number | null = null;
  const wanted = () => inView && !document.hidden && !still;
  const tryPlay = () => {
    const p = getPlayer();
    if (!p || !wanted()) return;
    p.getPaused().then((paused: boolean) => {
      if (paused && scope.alive && wanted()) p.play().catch(retrySoon);
    }).catch(() => undefined);
  };
  // 0.4s, 0.8s, 1.6s … up to six tries; playing, returning to the hero or a tap starts the count again.
  const retrySoon = () => {
    if (!scope.alive || !wanted() || retries >= 6) return;
    scope.clearTimeout(retryTimer);
    retryTimer = scope.timeout(tryPlay, 400 * 2 ** retries);
    retries += 1;
  };
  const sync = () => {
    const p = getPlayer();
    if (!p) return;
    retries = 0;
    if (wanted()) tryPlay();
    else p.pause().catch(() => undefined);
  };

  /*
    Quality: set through the API as soon as the player is ready, because background
    embeds ignore the URL's `quality` and stay on "auto". 720p starts quickly; it goes
    up to 1080p once the connection has shown it is fast. Starting at 1080p took ~19s to show
    a picture at 1.3 Mbps, and Vimeo then fell to 240p. One long stall at 1080p
    goes back to 720p for good.
    This is a request, not a floor: below ~2 Mbps Vimeo still serves 540p or less.
    Only a file of our own (like public/videos) can guarantee a minimum.
  */
  let quality: "" | "720p" | "1080p" = "";
  let settled = false;
  const setQuality = (next: "720p" | "1080p") => {
    const p = getPlayer();
    if (!p || quality === next || settled) return;
    if (quality === "1080p") settled = true;
    quality = next;
    p.setQuality(next).catch(() => undefined);
  };

  const keepPlaying = (p: any) => {
    let ready = false;
    let stallTimer: number | null = null;
    p.ready().then(() => {
      if (!scope.alive) return;
      ready = true;
      setQuality("720p");
      const readyAt = performance.now();
      const saveData = !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
      const first = () => {
        p.off("timeupdate", first);
        // Judged by how soon this video really started. Chrome's own estimate (connection.downlink)
        // read 1.5 Mbps on a connection that carried 1080p, and Safari has none.
        const fast = !saveData && wanted() && performance.now() - readyAt < 2500;
        if (fast) setQuality("1080p");
      };
      p.on("timeupdate", first);
      sync();
    }).catch(() => undefined);
    p.on("playing", () => { retries = 0; scope.clearTimeout(stallTimer); });
    p.on("pause", retrySoon);
    p.on("bufferstart", () => {
      scope.clearTimeout(stallTimer);
      stallTimer = scope.timeout(() => { if (wanted()) setQuality("720p"); }, 1200);
    });
    p.on("bufferend", () => scope.clearTimeout(stallTimer));
    // The player never answered (failed request or an unfinished Vimeo connection check): load it once more.
    scope.timeout(() => { if (!ready && !revealed && !still) frame.src = frame.src; }, 15000);
  };

  scope.on(document, "visibilitychange", sync);
  scope.on(window, "online", sync);
  // Where autoplay is refused, the visitor's first tap or key press may allow it.
  const onGesture = () => { if (wanted()) { retries = 0; tryPlay(); } };
  for (const type of ["pointerup", "keydown"]) scope.on(document, type as "pointerup", onGesture, { passive: true, once: true });
  if ("IntersectionObserver" in window) {
    const io = scope.observe(new IntersectionObserver((entries) => {
      inView = entries[entries.length - 1].isIntersecting;
      sync();
    }, { threshold: 0.05 }));
    io.observe(wrap);
  }

  const doc = document as Document & { prerendering?: boolean };
  if (doc.prerendering) scope.on(document, "prerenderingchange", boot, { once: true });
  else boot();

  scope.on(window, "pageshow", (e: PageTransitionEvent) => { if (e.persisted) { revealed = false; reveal(); } });

  const poster = wrap.querySelector<HTMLImageElement>(".hero-video-poster");
  if (poster && poster.tagName === "IMG") {
    scope.on(poster, "error", () => { poster.style.display = "none"; }, { once: true });
    if (poster.complete && poster.naturalWidth === 0) poster.style.display = "none";
  }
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
    The thumbnail player starts 2s after the hero background is playing (or after
    12s), so the two Vimeo players don't split the connection at start-up and
    the full-screen video gets there first. Its still frame shows until then.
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
  if (document.querySelector(".hero-video-bg.is-playing")) startThumb();
  else {
    scope.on(document, "synkyn:vimeoready", () => scope.timeout(startThumb, 2000), { once: true });
    scope.timeout(startThumb, 12000);
  }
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
