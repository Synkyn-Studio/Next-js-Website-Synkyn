/*
  Warm glow behind the first section of every page except Home, Terms and
  Privacy (plain black): ember, orange and gold light drifting slowly through
  black, in an endless loop. Pure CSS (public/assets/liquid.css): each glow is
  a soft radial gradient moved only by transform, so it runs on the
  compositor, never pauses while the page scrolls, and needs no WebGL.
  behaviors/liquid-background.ts only cuts the layer off at the first
  section's lower edge.

  Reusable: render <LiquidBackground /> once (the root layout does). A first
  section that should show it needs a transparent background.
*/

export default function LiquidBackground() {
  return (
    <div className="liquid-bg" aria-hidden="true">
      <span className="liquid-bg-glow liquid-bg-glow--ember" />
      <span className="liquid-bg-glow liquid-bg-glow--orange" />
      <span className="liquid-bg-glow liquid-bg-glow--gold" />
      <span className="liquid-bg-vignette" />
    </div>
  );
}
