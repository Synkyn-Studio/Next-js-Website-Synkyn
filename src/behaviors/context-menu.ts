/*
  Custom right-click menu: context-aware quick actions.

  What the menu offers depends on where it was opened:
    video     a film playing in the Library pop-up, on a project page or in the
              Home showreel: play/pause, sound, replay, project details
    work      a Library tile or a Print Album card: view it, browse the rest,
              ask for something similar
    hero / services / about / contact / print / library: that section's actions
    general   anywhere else: the main routes
  Every action maps to something that exists on the site (a route, a section
  id, an existing button); nothing is shown that would do nothing.

  Text selections, links and mailto links keep their own actions at the top.
  Inputs and editable content keep the browser's menu; Shift + right-click
  always gives the browser's menu. On touch screens a long press on a work
  card or a playing film opens the same menu; everywhere else long press stays
  the platform's (text selection, link previews), and scrolling cancels it.
*/

import type { Scope } from "@/lib/runtime/scope";
import { smoothScrollTo } from "@/lib/runtime/smooth-scroll";
import { CONTACT_EMAIL, ROUTES } from "@/lib/site";
import { copyText, toast } from "@/lib/toast";

type Action = { label: string; icon: string; hint?: string; run: () => void };
type Entry = Action | "sep";

const ICONS = {
  work: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.5v5l4-2.5z"/>',
  grid: '<rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/>',
  studio: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/>',
  team: '<circle cx="9" cy="8.5" r="3"/><circle cx="17" cy="9.5" r="2.4"/><path d="M3.5 19.5c.6-3 2.8-4.7 5.5-4.7s4.9 1.7 5.5 4.7M15 14.9c2.6-.3 4.8 1.2 5.5 4.1"/>',
  story: '<path d="M5 4h10l4 4v12H5z"/><path d="M15 4v4h4M8.5 12h7M8.5 15.5h7"/>',
  services: '<path d="M12 3l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L4.8 8.3l5-.7z"/>',
  prints: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.8"/><path d="M21 16l-5-5-9 9"/>',
  start: '<path d="M4 12h12M11 6l6 6-6 6"/><path d="M20 5v14"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
  link: '<path d="M10 14a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1 1"/><path d="M14 10a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1-1"/>',
  open: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  newTab: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  top: '<path d="M12 19V5M5 12l7-7 7 7"/>',
  play: '<path d="M7 4.5v15l12-7.5z"/>',
  pause: '<rect x="6" y="4.5" width="4" height="15" rx="1"/><rect x="14" y="4.5" width="4" height="15" rx="1"/>',
  sound: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  replay: '<path d="M3 12a9 9 0 1 0 2.64-6.36"/><path d="M3 3v6h6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.2"/>',
  down: '<path d="M12 5v14M5 12l7 7 7-7"/>',
};

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const MOD = isMac ? "⌘" : "Ctrl+";

const EDITABLE = 'input, textarea, select, [contenteditable=""], [contenteditable="true"]';
const WORK_CARD = ".bento-item[data-id], .pf-feat-card, .pf-card";
/** Where a long press on a touch screen opens the menu (cards and playing films only). */
const TOUCH_ZONES = `${WORK_CARD}, .vmo-stage, #video-modal .v-click`;

const path = () => location.pathname.replace(/\/+$/, "") || "/";

/** Client-side navigation through an existing Next <Link> when there is one, else a normal load. */
function go(href: string) {
  const [route, hash] = href.split("#");
  if (path() === (route || "/") && hash) {
    const el = document.getElementById(hash);
    if (el) { smoothScrollTo(el, { duration: 1.1, offset: -96 }); return; }
  }
  const link = Array.from(document.querySelectorAll<HTMLAnchorElement>(`a[href="${href}"]`)).find((a) => !a.target);
  if (link) link.click();
  else location.assign(href);
}

// Sections land just under the fixed navbar.
const scrollToEl = (el: Element | null) => { if (el) smoothScrollTo(el as HTMLElement, { duration: 1.1, offset: -96 }); };

function mediaAt(x: number, y: number, target: Element | null): HTMLElement | null {
  const direct = target?.closest?.<HTMLElement>("img, video, picture");
  if (direct) return direct;
  for (const el of document.elementsFromPoint(x, y)) {
    if (el instanceof HTMLImageElement || el instanceof HTMLVideoElement) return el;
  }
  return null;
}

/* ---------- Shared actions ---------- */
const A = {
  work: (label = "Explore Our Work"): Action => ({ label, icon: ICONS.work, run: () => go(ROUTES.library) }),
  about: (label = "About Synkyn"): Action => ({ label, icon: ICONS.studio, run: () => go(ROUTES.about) }),
  services: (): Action => ({ label: "Our Services", icon: ICONS.services, run: () => go("/#services") }),
  prints: (): Action => ({ label: "Print Album", icon: ICONS.prints, run: () => go(ROUTES.printAlbum) }),
  start: (label = "Start a Project"): Action => ({ label, icon: ICONS.start, run: () => go(ROUTES.contact) }),
  top: (): Action => ({ label: "Back to Top", icon: ICONS.top, run: () => smoothScrollTo(0, { duration: 1.1 }) }),
  copyEmail: (): Action => ({ label: "Copy Email Address", icon: ICONS.copy, run: async () => { if (await copyText(CONTACT_EMAIL)) toast(`Email copied: ${CONTACT_EMAIL}`); } }),
  enquire: (): Action => ({ label: "Send an Enquiry", icon: ICONS.mail, run: () => { location.href = `mailto:${CONTACT_EMAIL}`; } }),
};
const scrolled = () => window.scrollY > 300;

type Context = { caption: string; entries: Entry[] };

/** Video under the pointer: the Library pop-up, a project page player, or the Home showreel. */
function videoContext(target: Element): Context | null {
  const stage = target.closest<HTMLElement>(".vmo-stage");
  const showreel = !stage ? target.closest<HTMLElement>("#video-modal") : null;
  if (!stage && !showreel) return null;
  const root = stage ? (stage.closest<HTMLElement>(".media-modal__slide, .work-slide") || stage) : showreel!;
  const playBtn = root.querySelector<HTMLButtonElement>(stage ? ".vmo-play" : "#v-play");
  const muteBtn = root.querySelector<HTMLButtonElement>(stage ? ".vmo-mute" : "#v-mute");
  const playing = playBtn?.getAttribute("aria-label") === "Pause";
  const muted = muteBtn?.getAttribute("aria-label") === "Unmute";
  const entries: Entry[] = [];
  if (playBtn) entries.push({ label: playing ? "Pause Video" : "Play Video", icon: playing ? ICONS.pause : ICONS.play, hint: "Space", run: () => playBtn.click() });
  if (muteBtn) entries.push({ label: muted ? "Turn Sound On" : "Mute Sound", icon: ICONS.sound, run: () => muteBtn.click() });
  entries.push({ label: "Replay Video", icon: ICONS.replay, run: () => (stage || showreel)!.dispatchEvent(new CustomEvent("sk:replay", { bubbles: false })) });
  // Project details: the Library pop-up links to the project page when there is one.
  const inLibraryModal = !!stage?.closest("#media-modal");
  if (inLibraryModal) {
    const id = document.getElementById("media-modal")?.dataset.workId;
    const card = id ? document.querySelector<HTMLAnchorElement>(`a.bento-item[data-id="${id}"]`) : null;
    if (card) entries.push("sep", { label: "View Project Details", icon: ICONS.info, run: () => location.assign(card.href) });
  } else if (showreel) {
    entries.push("sep", A.work());
  }
  return { caption: "Film / Playback", entries };
}

function workCardContext(card: HTMLElement): Context {
  const isPrint = card.matches(".pf-feat-card, .pf-card");
  const entries: Entry[] = [{ label: isPrint ? "View Gallery" : "View Project", icon: ICONS.open, run: () => card.click() }];
  if (!isPrint && card instanceof HTMLAnchorElement && card.href) {
    entries.push({ label: "Open Project Page", icon: ICONS.newTab, run: () => location.assign(card.href) });
  }
  entries.push(
    isPrint
      ? { label: "Explore All Prints", icon: ICONS.grid, run: () => scrollToEl(document.getElementById("pf-gallery")) }
      : { label: "Explore All Projects", icon: ICONS.grid, run: () => { (document.querySelector<HTMLButtonElement>('.lib-filter[aria-pressed="false"]:first-child') || null)?.click(); scrollToEl(document.querySelector(".lib-head")); } },
    "sep",
    A.start("Contact for a Similar Project"),
  );
  return { caption: isPrint ? "Print Album / Quick Actions" : "Portfolio / Quick Actions", entries };
}

function sectionContext(target: Element): Context | null {
  const p = path();
  const inEl = (sel: string) => !!target.closest(sel);
  if (p === "/") {
    if (inEl("#hero")) {
      const showreel = (window as unknown as { openVideoModal?: () => void }).openVideoModal;
      const entries: Entry[] = [A.work()];
      if (showreel) entries.push({ label: "Play Showreel", icon: ICONS.play, run: () => showreel() });
      entries.push(A.about("Discover Synkyn"), A.start());
      return { caption: "Synkyn Studios / Welcome", entries };
    }
    if (inEl("#services")) {
      return { caption: "Services / Quick Actions", entries: [
        { label: "Explore Services", icon: ICONS.services, run: () => scrollToEl(document.getElementById("services")) },
        A.work("View Related Work"), A.start(),
      ] };
    }
  }
  if (p === ROUTES.library && inEl("#pf-top")) {
    return { caption: "Library / Quick Actions", entries: [
      { label: "Explore Our Work", icon: ICONS.down, run: () => scrollToEl(document.querySelector(".lib-head")) },
      A.prints(), A.start(),
    ] };
  }
  if (p === ROUTES.printAlbum && inEl("#pf-top, #pf-featured, #pf-gallery, #pf-work")) {
    return { caption: "Print Album / Quick Actions", entries: [
      { label: "Explore All Prints", icon: ICONS.down, run: () => scrollToEl(document.getElementById("pf-gallery")) },
      A.work("Moving-Image Work"), A.start(),
    ] };
  }
  if (p === ROUTES.about) {
    const onTeam = inEl("#team");
    return { caption: onTeam ? "The Studio / Quick Actions" : "About / Quick Actions", entries: [
      { label: "Our Story", icon: ICONS.story, run: () => scrollToEl(document.getElementById("our-story")) },
      { label: "Meet the Studio", icon: ICONS.team, run: () => scrollToEl(document.getElementById("team")) },
      A.work(),
      "sep", A.start("Get in Touch"),
    ] };
  }
  if (p === ROUTES.contact) {
    const entries: Entry[] = [A.enquire(), A.copyEmail()];
    if (scrolled()) entries.push("sep", A.top());
    return { caption: "Contact / Quick Actions", entries };
  }
  if (p.startsWith("/work/")) {
    return { caption: "Project / Quick Actions", entries: [
      { label: "Copy Project Link", icon: ICONS.link, run: async () => { if (await copyText(location.href)) toast("Project link copied"); } },
      A.work("Explore All Projects"),
      "sep", A.start("Start a Project Like This"),
    ] };
  }
  return null;
}

function generalContext(): Context {
  const entries: Entry[] = [A.work(), A.about(), A.services(), A.start()];
  if (scrolled()) entries.push("sep", A.top());
  return { caption: "Synkyn Studios / Navigate", entries };
}

export function contextMenu(scope: Scope) {
  let lastPointer = "mouse";
  scope.on(document, "pointerdown", (e: PointerEvent) => { lastPointer = e.pointerType || "mouse"; }, { capture: true, passive: true });
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const menu = document.createElement("div");
  menu.className = "sk-ctx";
  menu.setAttribute("role", "menu");
  menu.setAttribute("aria-label", "Quick actions");
  menu.tabIndex = -1;
  menu.hidden = true;
  document.body.appendChild(menu);
  scope.add(() => menu.remove());

  let open = false;
  let returnFocus: HTMLElement | null = null;

  const items = () => Array.from(menu.querySelectorAll<HTMLButtonElement>(".sk-ctx__item"));

  const close = (restoreFocus = false) => {
    if (!open) return;
    open = false;
    const done = () => { if (!open) { menu.hidden = true; menu.replaceChildren(); menu.classList.remove("is-open"); } };
    if (!reduceMotion.matches && menu.animate) {
      menu.getAnimations().forEach((a) => a.cancel());
      const out = menu.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-4px) scale(0.97)" }], { duration: 150, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" });
      out.onfinish = () => { done(); out.cancel(); };
    } else done();
    if (restoreFocus && returnFocus && document.contains(returnFocus)) returnFocus.focus({ preventScroll: true });
    returnFocus = null;
  };

  const render = (ctx: Context) => {
    menu.replaceChildren();
    const head = document.createElement("div");
    head.className = "sk-ctx__caption";
    head.setAttribute("aria-hidden", "true");
    const parts = ctx.caption.split(" / ");
    head.innerHTML = `<span class="sk-ctx__dot"></span>`;
    parts.forEach((t, i) => {
      if (i) head.insertAdjacentHTML("beforeend", '<span class="sk-ctx__slash">/</span>');
      const s = document.createElement("span");
      s.textContent = t;
      if (i) s.className = "sk-ctx__sub";
      head.appendChild(s);
    });
    menu.appendChild(head);
    const list = ctx.entries.filter((e, i, a) => e !== "sep" || (i > 0 && i < a.length - 1 && a[i - 1] !== "sep"));
    list.forEach((entry) => {
      if (entry === "sep") {
        const s = document.createElement("div");
        s.className = "sk-ctx__sep";
        s.setAttribute("role", "separator");
        menu.appendChild(s);
        return;
      }
      const b = document.createElement("button");
      b.type = "button";
      b.className = "sk-ctx__item";
      b.setAttribute("role", "menuitem");
      b.tabIndex = -1;
      b.innerHTML =
        `<svg class="sk-ctx__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${entry.icon}</svg>` +
        `<span class="sk-ctx__label"></span>` +
        (entry.hint ? `<span class="sk-ctx__hint" aria-hidden="true">${entry.hint}</span>` : "");
      b.querySelector(".sk-ctx__label")!.textContent = entry.label;
      b.addEventListener("click", () => {
        b.classList.add("is-picked");
        const run = () => { close(); entry.run(); };
        if (reduceMotion.matches) run(); else window.setTimeout(run, 110);
      });
      menu.appendChild(b);
    });
  };

  const place = (x: number, y: number) => {
    // Above any open overlay (the showreel sits at the top z-index and is moved to the end of <body> when it opens).
    if (menu.nextSibling) document.body.appendChild(menu);
    menu.hidden = false;
    menu.classList.add("is-open");
    menu.getAnimations().forEach((a) => a.cancel());
    const { width, height } = menu.getBoundingClientRect();
    const vw = window.innerWidth, vh = window.innerHeight, m = 10;
    const flipX = x + width + m > vw, flipY = y + height + m > vh;
    const left = Math.min(Math.max(m, flipX ? x - width : x), vw - width - m);
    const top = Math.min(Math.max(m, flipY ? y - height : y), vh - height - m);
    menu.style.left = `${Math.round(left)}px`;
    menu.style.top = `${Math.round(top)}px`;
    const origin = `${flipX ? "right" : "left"} ${flipY ? "bottom" : "top"}`;
    menu.style.transformOrigin = origin;
    // Compositor-driven (Web Animations): smooth even while the page is busy.
    if (!reduceMotion.matches && menu.animate) {
      const ease = "cubic-bezier(0.16, 1, 0.3, 1)";
      menu.animate([{ opacity: 0, transform: `translateY(${flipY ? 6 : -6}px) scale(0.94)` }, { opacity: 1, transform: "none" }], { duration: 320, easing: ease });
      Array.from(menu.children).forEach((el, i) => {
        (el as HTMLElement).animate([{ opacity: 0, transform: `translateX(${flipX ? 6 : -6}px)` }, { opacity: 1, transform: "none" }], { duration: 280, delay: 40 + i * 25, easing: ease, fill: "backwards" });
      });
    }
  };

  const build = (target: Element | null, x: number, y: number, media: HTMLElement | null) => {
    const entries: Entry[] = [];
    const selection = (window.getSelection()?.toString() || "").trim();
    const link = target?.closest?.<HTMLAnchorElement>("a[href]");
    const href = link && !link.hasAttribute("data-noop-link") ? link.getAttribute("href") || "" : "";
    const card = target?.closest?.<HTMLElement>(WORK_CARD) || null;

    // 1. What the pointer is on: selected text, a link (not a work card, which gets its own actions).
    if (selection) {
      entries.push({ label: "Copy", icon: ICONS.copy, hint: `${MOD}C`, run: async () => { if (await copyText(selection)) toast("Copied to clipboard"); } });
      const flat = selection.replace(/s+/g, " ");
      const short = flat.length > 22 ? `${flat.slice(0, 22)}…` : flat;
      entries.push({ label: `Search Google for “${short}”`, icon: ICONS.search, run: () => window.open(`https://www.google.com/search?q=${encodeURIComponent(selection)}`, "_blank", "noopener") });
      entries.push("sep");
    }
    if (link && !card && href.startsWith("mailto:")) {
      const address = decodeURIComponent(href.slice(7).split("?")[0]);
      entries.push({ label: "Send Email", icon: ICONS.mail, run: () => link.click() });
      entries.push({ label: "Copy Email Address", icon: ICONS.copy, run: async () => { if (await copyText(address)) toast(`Email copied: ${address}`); } });
      entries.push("sep");
    } else if (link && !card && href && !/^(javascript:|tel:)/i.test(href)) {
      const abs = link.href;
      const external = link.target === "_blank";
      entries.push({ label: external ? "Open Link" : "Open", icon: ICONS.open, run: () => link.click() });
      if (!external) entries.push({ label: "Open in New Tab", icon: ICONS.newTab, run: () => window.open(abs, "_blank", "noopener") });
      entries.push({ label: "Copy Link Address", icon: ICONS.link, run: async () => { if (await copyText(abs)) toast("Link copied"); } });
      entries.push("sep");
    }

    // 2. Where it is: a playing film, a work card, a known section, or anywhere.
    const ctx = (target && videoContext(target)) || (card ? workCardContext(card) : null) || (target && sectionContext(target)) || generalContext();
    if (media && !card && ctx.caption.endsWith("Navigate")) ctx.caption = "© Synkyn Studios / All Rights Reserved";
    render({ caption: ctx.caption, entries: [...entries, ...ctx.entries] });
    place(x, y);
  };

  const openAt = (target: Element | null, x: number, y: number, media: HTMLElement | null, keyboard = false) => {
    returnFocus = (document.activeElement as HTMLElement | null) !== document.body ? (document.activeElement as HTMLElement | null) : null;
    open = true;
    build(target, x, y, media);
    if (keyboard) items()[0]?.focus();
    else menu.focus({ preventScroll: true });
  };

  scope.on(document, "contextmenu", (e: MouseEvent) => {
    const target = e.target as Element | null;
    if (menu.contains(target)) { e.preventDefault(); return; }
    const media = mediaAt(e.clientX, e.clientY, target);

    if (!media && target?.closest?.(EDITABLE)) { close(); return; }

    const pointer = (e as PointerEvent).pointerType || lastPointer;
    const touchLike = pointer === "touch" || pointer === "pen" || !finePointer.matches;
    if (touchLike) {
      // Touch: the long-press timer below handles cards and films; elsewhere
      // the platform keeps its own menu. Media is still protected.
      if (media || (target && target.closest(TOUCH_ZONES))) e.preventDefault();
      return;
    }
    if (e.shiftKey) { close(); return; }

    e.preventDefault();
    const keyboard = (e.button !== 2 && !e.ctrlKey) || (e.clientX === 0 && e.clientY === 0);
    let x = e.clientX, y = e.clientY;
    const focused = document.activeElement as HTMLElement | null;
    if (keyboard && focused && focused !== document.body) {
      const r = focused.getBoundingClientRect();
      x = r.left + Math.min(24, r.width / 2);
      y = r.bottom + 4;
    }
    openAt(keyboard ? focused : target, x, y, keyboard ? null : media, keyboard);
  }, { capture: true });

  /* ---------- Touch: long press on a card or a playing film ---------- */
  let pressTimer = 0, pressX = 0, pressY = 0, pressTarget: Element | null = null, suppressClick = false;
  const cancelPress = () => { if (pressTimer) { window.clearTimeout(pressTimer); pressTimer = 0; } };
  scope.on(document, "touchstart", (e: TouchEvent) => {
    cancelPress();
    if (e.touches.length !== 1) return;
    const t = e.target as Element | null;
    const zone = t?.closest?.(TOUCH_ZONES);
    if (!zone || t?.closest?.(EDITABLE)) return;
    pressX = e.touches[0].clientX; pressY = e.touches[0].clientY; pressTarget = t;
    pressTimer = window.setTimeout(() => {
      pressTimer = 0;
      suppressClick = true;
      if (navigator.vibrate) { try { navigator.vibrate(8); } catch { /* not allowed */ } }
      openAt(pressTarget, pressX, pressY, null);
    }, 520);
  }, { passive: true });
  scope.on(document, "touchmove", (e: TouchEvent) => {
    if (!pressTimer) return;
    const t = e.touches[0];
    if (Math.abs(t.clientX - pressX) > 10 || Math.abs(t.clientY - pressY) > 10) cancelPress();
  }, { passive: true });
  scope.on(document, "touchend", cancelPress, { passive: true });
  scope.on(document, "touchcancel", cancelPress, { passive: true });
  scope.on(window, "scroll", cancelPress, { passive: true });
  // The finger lifting after a long press must not also open the card under it.
  scope.on(document, "click", (e: MouseEvent) => {
    if (!suppressClick) return;
    suppressClick = false;
    if (!menu.contains(e.target as Node)) { e.preventDefault(); e.stopPropagation(); }
  }, { capture: true });

  scope.on(menu, "keydown", (e: KeyboardEvent) => {
    const list = items();
    const i = list.indexOf(document.activeElement as HTMLButtonElement);
    const move = (n: number) => { e.preventDefault(); list[(n + list.length) % list.length]?.focus(); };
    switch (e.key) {
      case "ArrowDown": move(i + 1); break;
      case "ArrowUp": move(i < 0 ? list.length - 1 : i - 1); break;
      case "Home": move(0); break;
      case "End": move(list.length - 1); break;
      case "Escape": e.preventDefault(); close(true); break;
      case "Tab": e.preventDefault(); close(true); break;
      case "Enter":
      case " ":
        if (i < 0) { e.preventDefault(); list[0]?.focus(); }
        break;
    }
  });

  scope.on(document, "pointerdown", (e: PointerEvent) => { if (open && !menu.contains(e.target as Node)) close(); }, { capture: true });
  scope.on(document, "keydown", (e: KeyboardEvent) => { if (open && e.key === "Escape") close(true); });
  scope.on(window, "wheel", () => close(), { passive: true });
  scope.on(window, "resize", () => close(), { passive: true });
  scope.on(window, "blur", () => close());
  scope.on(window, "popstate", () => close());

  scope.on(document, "dragstart", (e: DragEvent) => {
    const t = e.target as Element | null;
    if (t && (t.tagName === "IMG" || t.tagName === "VIDEO")) e.preventDefault();
  });

  const lockVideo = (v: HTMLVideoElement) => {
    v.setAttribute("controlslist", "nodownload noremoteplayback noplaybackrate");
    v.disablePictureInPicture = true;
    v.disableRemotePlayback = true;
  };
  document.querySelectorAll("video").forEach(lockVideo);
  const mo = new MutationObserver((records) => {
    for (const r of records) r.addedNodes.forEach((n) => {
      if (n instanceof HTMLVideoElement) lockVideo(n);
      else if (n instanceof Element) n.querySelectorAll("video").forEach(lockVideo);
    });
  });
  mo.observe(document.body, { childList: true, subtree: true });
  scope.observe(mo);
}
