/*
  Warm glow background (components/layout/LiquidBackground.tsx).

  The glows themselves are pure CSS and loop forever (public/assets/liquid.css).
  This behaviour only decides where they show:
  - plain black on Home, Terms and Privacy (PLAIN_ROUTES);
  - elsewhere, only behind the page's first section: a mask cuts the layer
    off at that section's lower edge, tracked as the page scrolls.
*/

import type { Scope } from "@/lib/runtime/scope";

/** Pages that stay plain black: Home, and the long-form legal pages. */
const PLAIN_ROUTES = ["/", "/terms", "/privacy"];

export function liquidBackground(scope: Scope) {
  const root = document.querySelector<HTMLElement>(".liquid-bg");
  if (!root) return;
  const path = location.pathname;
  if (PLAIN_ROUTES.some((r) => path === r || (r !== "/" && path.startsWith(r + "/")))) {
    root.classList.add("is-off");
    scope.add(() => root.classList.remove("is-off"));
    return;
  }

  /*
    The section is tagged data-liquid-hero so liquid.css can tune its type
    for the glow behind it.
  */
  let hero: HTMLElement | null = null;
  let fadedHero: HTMLElement | null = null;
  let heroVisible = true;
  const findHero = () => {
    if (hero?.isConnected) return hero;
    const main = document.getElementById("main-content") || document.querySelector("main");
    hero = main ? (Array.from(main.children).find((c) => c instanceof HTMLElement && c.getBoundingClientRect().height > 50) as HTMLElement | undefined) ?? null : null;
    hero?.setAttribute("data-liquid-hero", "");
    return hero;
  };
  const trackHero = () => {
    const el = findHero();
    /*
      The lower edge is wherever the first section stops being visible: its
      own bottom, or the top of the next section if that slides up over it
      (Library and Print album pin their hero while the gallery scrolls over).
    */
    let bottom = el ? el.getBoundingClientRect().bottom : window.innerHeight;
    const next = el?.nextElementSibling;
    if (next instanceof HTMLElement && next.getBoundingClientRect().height > 0) {
      const nextTop = next.getBoundingClientRect().top;
      /*
        A pinned hero with a see-through section sliding over it would show
        through behind that section's content, so it fades out as the section
        rises (fully gone by the time it reaches ~40% of the screen).
      */
      if (el && nextTop < bottom - 1) {
        const o = Math.max(0, Math.min(1, (nextTop - window.innerHeight * 0.4) / (window.innerHeight * 0.45)));
        el.style.opacity = o.toFixed(3);
        el.style.visibility = o === 0 ? "hidden" : "";
        fadedHero = el;
      } else if (el && fadedHero === el) {
        el.style.opacity = "";
        el.style.visibility = "";
      }
      bottom = Math.min(bottom, nextTop);
    }
    root.style.setProperty("--liquid-cut", `${Math.round(bottom)}px`);
    const visible = bottom > 0;
    if (visible !== heroVisible) {
      heroVisible = visible;
      root.classList.toggle("is-gone", !visible);
    }
  };

  root.classList.add("is-hero");
  scope.add(() => {
    root.classList.remove("is-hero", "is-gone");
    root.style.removeProperty("--liquid-cut");
    hero?.removeAttribute("data-liquid-hero");
    if (fadedHero) { fadedHero.style.opacity = ""; fadedHero.style.visibility = ""; }
  });

  let queued = false;
  const onScroll = () => {
    if (queued) return;
    queued = true;
    scope.raf(() => { queued = false; trackHero(); });
  };
  scope.on(window, "scroll", onScroll, { passive: true });
  scope.on(window, "resize", onScroll, { passive: true });
  // Page content (and its height) can settle after mount.
  scope.timeout(trackHero, 300);
  scope.timeout(trackHero, 1200);
  trackHero();
}
