/*
  Cursor aura: a soft gold ring that trails the pointer, plus a light magnetic
  pull on buttons. Desktop (fine pointer) only, and off with reduced motion.

  The pointer itself is always the gold CSS cursor (public/assets/cursors.css,
  loaded in <head>), so it is there from the first paint, during loading and
  through page transitions, with no lag. The aura is decoration on top of it:
    default    a small ring following the pointer with a slight lag
    clickable  the ring opens up and fills faintly gold
    pressed    the ring tightens
    text       the ring fades, leaving the I-beam clean for selecting
    hidden     over embedded players/maps (their own cursor), outside the
               window, or while the right-click menu is open
*/

import type { Scope } from "@/lib/runtime/scope";

const CLICKABLE = 'a[href], button:not(:disabled), [role="button"], [role="menuitem"], label[for], summary, select, .bento-item, .pf-card, .pf-feat-card, .clickable';
const TEXTY = 'input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"], [contenteditable=""]';
const MAGNETIC = '[data-magnetic], .media-modal__cta, #back-to-top-btn, .lib-filter, .pf-chip, .btn-explore-gallery, .nav-hamburger, .header-two a[href="/contact"]';

export function cursorAura(scope: Scope) {
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!fine.matches || reduce.matches) return;

  const aura = document.createElement("div");
  aura.className = "sk-aura";
  aura.setAttribute("aria-hidden", "true");
  document.body.appendChild(aura);
  scope.add(() => aura.remove());

  let x = -100, y = -100, ax = -100, ay = -100, raf = 0, seen = false;
  let state = "", pressed = false;
  // A tap also fires mouse events (mouseover, mousemove, mousedown) at the tap point; ignore
  // them for a moment so a tap never leaves the ring on screen (hybrid laptops, tablets that
  // report a fine pointer, the browser's phone preview).
  let touchUntil = 0;
  const fromTouch = () => performance.now() < touchUntil;

  const setState = (s: string) => {
    if (s === state) return;
    state = s;
    aura.dataset.state = s;
  };
  const tick = () => {
    ax += (x - ax) * 0.2;
    ay += (y - ay) * 0.2;
    aura.style.transform = `translate3d(${ax.toFixed(1)}px, ${ay.toFixed(1)}px, 0)`;
    if (Math.abs(x - ax) > 0.15 || Math.abs(y - ay) > 0.15) raf = requestAnimationFrame(tick);
    else raf = 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  scope.add(() => cancelAnimationFrame(raf));

  /* ---------- Magnetic pull (CSS `translate`, so it never fights an element's own transform) ---------- */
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

  const hide = () => { aura.classList.remove("is-on", "is-pressed"); seen = false; pressed = false; release(); };
  scope.on(document, "pointerdown", (e: PointerEvent) => {
    if (e.pointerType !== "mouse") { touchUntil = performance.now() + 900; hide(); }
  }, { capture: true, passive: true });
  scope.on(document, "touchstart", () => { touchUntil = performance.now() + 900; hide(); }, { capture: true, passive: true });

  scope.on(document, "mousemove", (e: MouseEvent) => {
    if (fromTouch()) return;
    x = e.clientX; y = e.clientY;
    if (!seen) { seen = true; ax = x; ay = y; aura.classList.add("is-on"); }
    kick();
    if (mag) pull(mag);
  }, { passive: true });

  scope.on(document, "mouseover", (e: MouseEvent) => {
    const t = e.target as Element | null;
    if (!t || !t.closest || fromTouch()) return;
    if (t.closest("iframe")) { setState("hidden"); return; }
    if (t.closest(TEXTY)) setState("text");
    else if (t.closest(CLICKABLE)) setState("hover");
    else setState("");
    const m = t.closest<HTMLElement>(MAGNETIC);
    if (m !== mag) {
      release();
      // Only elements that are not already positioned with `translate` (Tailwind's translate-* utilities use it).
      if (m && getComputedStyle(m).translate === "none") { mag = m; pull(m); }
    }
  }, { passive: true });

  // Leaving the window, or moving into an embedded player or map (which draws its own cursor).
  scope.on(document, "mouseout", (e: MouseEvent) => {
    const to = e.relatedTarget as Element | null;
    if (!to || to.tagName === "IFRAME") { aura.classList.remove("is-on"); seen = false; release(); }
  }, { passive: true });

  scope.on(document, "mousedown", () => { if (fromTouch()) return; pressed = true; aura.classList.add("is-pressed"); }, { passive: true });
  scope.on(document, "mouseup", () => { if (pressed) { pressed = false; aura.classList.remove("is-pressed"); } }, { passive: true });
  scope.on(document, "contextmenu", () => { pressed = false; aura.classList.remove("is-pressed"); aura.classList.add("is-menu"); }, { passive: true });
  scope.on(document, "pointerdown", () => aura.classList.remove("is-menu"), { capture: true, passive: true });
  scope.on(document, "keydown", (e: KeyboardEvent) => { if (e.key === "Escape") aura.classList.remove("is-menu"); });
  scope.on(document, "visibilitychange", () => { if (document.hidden) { aura.classList.remove("is-on"); seen = false; } });
}
