/*
  Terms & Privacy (components/legal/LegalDoc + LegalSectionsSheet).

  Built to stay smooth on phones: the document itself is never hidden or
  animated (only the hero fades in once), scroll work is one passive listener
  batched into a single animation frame, and everything else is driven by
  IntersectionObserver.

  Breakpoints match terms.css: phone <= 680px, tablet 681-1099px, desktop >= 1100px.
*/

import type { Scope } from "@/lib/runtime/scope";
import { expoEase, smoothScrollTo } from "@/lib/runtime/smooth-scroll";

const PHONE = "(max-width: 680px)";
const DESKTOP = "(min-width: 1100px)";

/** Hero only: badge, title, intro and date fade up once on load. */
export function termsReveals(scope: Scope) {
  const els = Array.from(document.querySelectorAll<HTMLElement>(".tc-hero .tc-reveal"));
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    els.forEach((el) => el.classList.add("is-in"));
    return;
  }
  els.forEach((el, i) => { el.style.transitionDelay = `${i * 70}ms`; });
  scope.raf(() => scope.raf(() => els.forEach((el) => el.classList.add("is-in"))));
}

/**
 * Highlights the section being read (sidebar / card list, sheet list and the
 * floating button's "03/19" counter) and fills the desktop progress bar.
 */
export function termsTocSpy(scope: Scope) {
  const listEl = document.querySelector<HTMLElement>(".tc-toc__list");
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>(".tc-toc__list a"));
  const sheetItems = Array.from(document.querySelectorAll<HTMLElement>(".tc-sheet__item"));
  const counter = document.querySelector<HTMLElement>("[data-tc-current]");
  const sections = links
    .map((a) => document.getElementById((a.getAttribute("href") || "").slice(1)))
    .filter((el): el is HTMLElement => !!el);
  if (!sections.length) return;

  let current = -1;
  const setActive = (index: number) => {
    if (index === current) return;
    current = index;
    links.forEach((l, i) => {
      l.classList.toggle("is-active", i === index);
      if (i === index) l.setAttribute("aria-current", "location");
      else l.removeAttribute("aria-current");
    });
    sheetItems.forEach((b, i) => b.classList.toggle("is-active", i === index));
    if (counter) counter.textContent = String(Math.max(index, 0) + 1).padStart(2, "0");
    // Keep the active entry visible inside the (scrollable) desktop sidebar list.
    const active = links[index];
    if (listEl && active && listEl.scrollHeight > listEl.clientHeight) {
      const lr = listEl.getBoundingClientRect();
      const ar = active.getBoundingClientRect();
      if (ar.top < lr.top + 8) listEl.scrollTop -= lr.top - ar.top + 24;
      else if (ar.bottom > lr.bottom - 8) listEl.scrollTop += ar.bottom - lr.bottom + 24;
    }
  };

  // The section whose top has passed the reading line (a third down the screen).
  const visible = new Set<HTMLElement>();
  if ("IntersectionObserver" in window) {
    const spy = scope.observe(new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target as HTMLElement) : visible.delete(e.target as HTMLElement)));
      const first = sections.findIndex((s) => visible.has(s));
      if (first !== -1) setActive(first);
    }, { rootMargin: "-30% 0px -65% 0px", threshold: 0 }));
    sections.forEach((s) => spy.observe(s));
  }
  setActive(0);

  // Desktop reading progress: one transform per frame, nothing else.
  const bar = document.querySelector<HTMLElement>(".tc-progress__bar");
  const body = document.querySelector<HTMLElement>(".tc-body");
  if (!bar || !body) return;
  const desktop = window.matchMedia(DESKTOP);
  let queued = false;
  const update = () => {
    queued = false;
    if (!desktop.matches) return;
    const r = body.getBoundingClientRect();
    const total = r.height - window.innerHeight * 0.6;
    const p = total > 0 ? Math.min(1, Math.max(0, (window.innerHeight * 0.3 - r.top) / total)) : 1;
    bar.style.transform = `scaleX(${p.toFixed(4)})`;
  };
  const queue = () => { if (!queued) { queued = true; scope.raf(update); } };
  scope.on(window, "scroll", queue, { passive: true });
  scope.on(window, "resize", queue, { passive: true });
  update();
}

/**
 * Table of contents per device (open on desktop and tablet, collapsed on
 * phones), the floating "Sections" button and its bottom sheet.
 */
export function termsResponsiveToc(scope: Scope) {
  const toc = document.querySelector<HTMLDetailsElement>(".tc-toc");
  if (!toc) return;
  const phone = window.matchMedia(PHONE);
  const desktop = window.matchMedia(DESKTOP);

  // The summary only toggles on phones; elsewhere the list stays open.
  let userTouched = false;
  const applyOpen = () => { if (!phone.matches) toc.open = true; else if (!userTouched) toc.open = false; };
  applyOpen();
  scope.on(phone, "change", () => { userTouched = false; applyOpen(); });
  scope.on(toc, "toggle", () => {
    if (!phone.matches && !toc.open) toc.open = true;
    else if (phone.matches) userTouched = true;
  });
  // Phones: picking a section folds the card away again.
  toc.querySelectorAll<HTMLAnchorElement>(".tc-toc__list a").forEach((a) => {
    scope.on(a, "click", () => { if (phone.matches) scope.timeout(() => { toc.open = false; userTouched = false; }, 250); });
  });

  const floatBtn = document.getElementById("tc-floating-toc");
  const sheet = document.getElementById("tc-sheet");
  if (!floatBtn || !sheet) return;

  // Show the button (tablet and phone) once the in-page contents card is off screen.
  let tocOnScreen = true;
  const syncButton = () => {
    const show = !desktop.matches && !tocOnScreen && sheet.hidden;
    floatBtn.classList.toggle("is-visible", show);
    floatBtn.tabIndex = show ? 0 : -1;
  };
  if ("IntersectionObserver" in window) {
    scope.observe(new IntersectionObserver(([e]) => {
      // Only "scrolled past" counts; before reaching it the hero is on screen.
      tocOnScreen = e.isIntersecting || e.boundingClientRect.top > 0;
      syncButton();
    })).observe(toc);
  }
  scope.on(desktop, "change", () => { if (desktop.matches && !sheet.hidden) close(false); syncButton(); });
  syncButton();

  let lastFocus: HTMLElement | null = null;
  const open = () => {
    lastFocus = document.activeElement as HTMLElement | null;
    sheet.hidden = false;
    floatBtn.setAttribute("aria-expanded", "true");
    document.body.classList.add("tc-sheet-open");
    // Lenis drives wheel and touch scrolling and ignores body overflow.
    window.lenis?.stop();
    syncButton();
    scope.raf(() => scope.raf(() => {
      sheet.classList.add("is-open");
      (sheet.querySelector<HTMLElement>(".tc-sheet__item.is-active") || sheet.querySelector<HTMLElement>(".tc-sheet__item"))?.focus({ preventScroll: true });
    }));
    // Bring the current section into view inside the list.
    const active = sheet.querySelector<HTMLElement>(".tc-sheet__item.is-active");
    const list = sheet.querySelector<HTMLElement>(".tc-sheet__list");
    if (active && list) list.scrollTop = Math.max(0, active.offsetTop - list.clientHeight / 2 + active.offsetHeight / 2);
  };
  function close(restoreFocus = true, then?: () => void) {
    sheet!.classList.remove("is-open");
    floatBtn!.setAttribute("aria-expanded", "false");
    document.body.classList.remove("tc-sheet-open");
    window.lenis?.start();
    const finish = () => {
      sheet!.hidden = true;
      syncButton();
      if (restoreFocus && lastFocus) lastFocus.focus({ preventScroll: true });
      then?.();
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) finish();
    else scope.timeout(finish, 260);
  }

  scope.on(floatBtn, "click", open);
  sheet.querySelectorAll<HTMLElement>("[data-tc-close]").forEach((el) => scope.on(el, "click", () => close()));
  scope.on(document, "keydown", (e: KeyboardEvent) => {
    if (sheet.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); close(); return; }
    // Keep Tab inside the sheet while it is open.
    if (e.key === "Tab") {
      const focusables = Array.from(sheet.querySelectorAll<HTMLElement>("button"));
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  sheet.querySelectorAll<HTMLButtonElement>("[data-tc-target]").forEach((btn) => {
    scope.on(btn, "click", () => {
      const id = btn.dataset.tcTarget || "";
      const target = document.getElementById(id);
      if (!target) return;
      close(false, () => {
        history.pushState(history.state, "", `#${id}`);
        smoothScrollTo(target, { offset: -80, duration: 1.1, easing: expoEase });
        target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      });
    });
  });
  // Leaving the page with the sheet open must not leave scrolling locked.
  scope.add(() => {
    if (!sheet.hidden) { document.body.classList.remove("tc-sheet-open"); window.lenis?.start(); }
  });
}
