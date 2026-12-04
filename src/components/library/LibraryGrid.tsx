"use client";

import { useMemo, useState } from "react";
import { ALL_WORKS, type Work } from "@/data/works";
import { planBands } from "./plan";
import WorkCard from "./WorkCard";

/* Vertical (9:16) films: they sit in the grid as tall tiles (see plan.ts). */
const isVertical = (w: Work) => w.ratio === "9:16";

interface Filter { key: string; label: string; test: (w: Work) => boolean }

const FILTERS: Filter[] = [
  { key: "all", label: "All work", test: () => true },
  { key: "film", label: "Film & trailers", test: (w) => /^(feature film|film \/ trailer)/i.test(w.category) },
  // Brand work: ad films, plus the VFX work for brands (RedBus).
  // Commissioned work only: the spec films (Camel, HEAD, Marshall) are under Spec work.
  { key: "ads", label: "Commercials", test: (w) => !w.spec && (/ad film/i.test(w.category) || w.category === "AI VFX") },
  { key: "social", label: "Social media", test: (w) => isVertical(w) },
  // Spec ad films (Camel, HEAD, Marshall); the vertical spec films sit under Social media.
  { key: "spec", label: "Spec work", test: (w) => !!w.spec && !isVertical(w) },
];

const TOTAL = ALL_WORKS.length;
const pad = (n: number) => String(n).padStart(2, "0");

export default function LibraryGrid() {
  const [active, setActive] = useState("all");
  // The fade-in plays only after a filter is chosen: on page load the grid is
  // simply there, with no half-faded first frame.
  const [filtered, setFiltered] = useState(false);

  const filters = useMemo(
    () => FILTERS.map((f) => ({ ...f, count: ALL_WORKS.filter(f.test).length })).filter((f) => f.key === "all" || f.count > 0),
    [],
  );
  const current = filters.find((f) => f.key === active) ?? filters[0];
  const shown = useMemo(() => ALL_WORKS.filter(current.test), [current]);
  const bands = useMemo(() => planBands(shown), [shown]);

  return (
    <>
      <header className="lib-head">
        <div className="lib-head__intro">
          <span className="lib-head__eyebrow">The Library</span>
          <h2 className="lib-head__title">Selected work</h2>
        </div>
        <div className="lib-filters" role="toolbar" aria-label="Filter the Library">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              className={`lib-filter${f.key === current.key ? " is-active" : ""}`}
              aria-pressed={f.key === current.key}
              onClick={() => { setActive(f.key); setFiltered(true); }}
            >
              <span>{f.label}</span>
              <span className="lib-filter__count">{pad(f.count)}</span>
            </button>
          ))}
        </div>
      </header>
      <p className="sr-only" aria-live="polite">{`Showing ${shown.length} of ${TOTAL} titles`}</p>
      <div id="bento-grid-container" className="lib-grid">
        {/* Keyed by filter: a new view fades in rather than reshuffling in place. */}
        <div key={current.key} className={`lib-grid__view${filtered ? " is-entering" : ""}`}>
          {bands.map((band, b) => (
            <div
              key={b}
              className={`lib-band lib-band--${band.kind}${band.side ? ` lib-band--${band.side}` : ""}${band.tall ? " lib-band--tall" : ""}`}
            >
              {band.tiles.map((t, j) => (
                <WorkCard key={t.work.id} work={t.work} size={t.size} index={t.index} total={shown.length} order={b * 3 + j} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
