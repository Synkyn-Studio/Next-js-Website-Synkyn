/*
  Molten gold flowing through black, behind the first section of every page
  except Home, Terms and Privacy (plain black). A fixed WebGL canvas, drawn by behaviors/liquid-background.ts (a
  domain-warped noise field coloured ember → orange → gold → white-gold),
  reacting gently to the pointer and to scroll, flowing in an endless loop.
  Styles and the static gradient (shown only before the first frame, or in a
  browser with no WebGL at all) are in public/assets/liquid.css.

  Reusable: render <LiquidBackground /> once (the root layout does). A first
  section that should show it needs a transparent background.
*/

export default function LiquidBackground() {
  return (
    <div className="liquid-bg" aria-hidden="true">
      <canvas className="liquid-bg-canvas" />
      <span className="liquid-bg-vignette" />
    </div>
  );
}
