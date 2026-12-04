/*
  Magnetic buttons: a light pull of small buttons towards the pointer.
  Desktop (fine pointer) only, and off with reduced motion.

  The pointer itself is the gold CSS cursor (public/assets/cursors.css, loaded
  in <head>), so it is there from the first paint with no lag. There is no
  trailing ring around it.
*/

import type { Scope } from "@/lib/runtime/scope";

const MAGNETIC = '[data-magnetic], .media-modal__cta, #back-to-top-btn, .lib-filter, .pf-chip, .btn-explore-gallery, .nav-hamburger, .header-two a[href="/contact"]';

export function cursorAura(scope: Scope) {
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!fine.matches || reduce.matches) return;

  let x = 0, y = 0;
  // A tap also fires mouse events at the tap point; ignore them for a moment so
  // a tap never leaves a button pulled out of place.
  let touchUntil = 0;
  const fromTouch = () => performance.now() < touchUntil;

  /* Magnetic pull (CSS `translate`, so it never fights an element's own transform) */
  let mag: HTMLElement | null = null;
  const release = () => {
    if (!mag) return;
    const el = mag;
    mag = null;
    el.style.transition = "translate 0.45s cubic-bezier(0.16, 1, 0.3, 1)";
    el.style.translate = "";
    window.setTimeout(() => { if (mag !== el) el.style.transition = ""; }, 460);
  };
  const pull = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    if (r.width > 420 || r.height > 160) return;
    const dx = (x - (r.left + r.width / 2)) / r.width;
    const dy = (y - (r.top + r.height / 2)) / r.height;
    el.style.transition = "translate 0.2s ease-out";
    el.style.translate = `${(dx * 8).toFixed(1)}px ${(dy * 6).toFixed(1)}px`;
  };
  scope.add(release);

  scope.on(document, "pointerdown", (e: PointerEvent) => {
    if (e.pointerType !== "mouse") { touchUntil = performance.now() + 900; release(); }
  }, { capture: true, passive: true });

  scope.on(document, "mousemove", (e: MouseEvent) => {
    if (fromTouch()) return;
    x = e.clientX; y = e.clientY;
    if (mag) pull(mag);
  }, { passive: true });

  scope.on(document, "mouseover", (e: MouseEvent) => {
    const t = e.target as Element | null;
    if (!t || !t.closest || fromTouch()) return;
    const m = t.closest<HTMLElement>(MAGNETIC);
    if (m !== mag) {
      release();
      // Only elements that are not already positioned with `translate` (Tailwind's translate-* utilities use it).
      if (m && getComputedStyle(m).translate === "none") { mag = m; pull(m); }
    }
  }, { passive: true });

  // Leaving the window, or moving into an embedded player or map.
  scope.on(document, "mouseout", (e: MouseEvent) => {
    const to = e.relatedTarget as Element | null;
    if (!to || to.tagName === "IFRAME") release();
  }, { passive: true });
}
