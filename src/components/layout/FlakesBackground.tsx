/*
  Gold triangle flakes drifting behind the whole site, all the same way
  (drawn by behaviors/flakes-background.ts, styled in public/assets/flakes.css).
  The layer sits below the liquid-gold first sections, so the flakes show only
  on the plain black parts of a page. Render once (the root layout does).
*/

export default function FlakesBackground() {
  return (
    <div className="flakes-bg" aria-hidden="true">
      <canvas />
    </div>
  );
}
