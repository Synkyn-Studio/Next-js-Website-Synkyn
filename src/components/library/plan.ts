import type { Work } from "@/data/works";

export type TileSize = "big" | "small" | "third" | "half" | "full" | "portrait";
export type BandKind = "lead" | "trio" | "duo" | "solo" | "reel";

export interface Tile { work: Work; size: TileSize; index: number }
export interface Band { kind: BandKind; side?: "left" | "right"; tiles: Tile[] }

const REEL_MAX = 4;
const isPortrait = (w: Work) => w.ratio === "9:16";

export function planBands(list: Work[]): Band[] {
  // Featured films first (they take the large lead tile); the rest keep their order.
  const works = [...list.filter((w) => w.feature), ...list.filter((w) => !w.feature)];
  const bands: Band[] = [];
  let i = 0;
  let next: "lead" | "trio" = "lead";
  let side: "left" | "right" = "left";
  const tile = (size: TileSize) => ({ work: works[i], size, index: i++ });

  while (i < works.length) {
    if (isPortrait(works[i])) {
      const tiles: Tile[] = [];
      while (i < works.length && isPortrait(works[i]) && tiles.length < REEL_MAX) tiles.push(tile("portrait"));
      bands.push({ kind: "reel", tiles });
      continue;
    }

    // How many 16:9 films follow, up to the next 9:16 one.
    let run = 0;
    while (i + run < works.length && !isPortrait(works[i + run])) run++;

    // Four left: two pairs, rather than three and a lone tile.
    if (run === 4 || run === 2) {
      bands.push({ kind: "duo", tiles: [tile("half"), tile("half")] });
    } else if (run >= 3) {
      if (next === "lead") {
        bands.push({ kind: "lead", side, tiles: [tile("big"), tile("small"), tile("small")] });
        side = side === "left" ? "right" : "left";
        next = "trio";
      } else {
        bands.push({ kind: "trio", tiles: [tile("third"), tile("third"), tile("third")] });
        next = "lead";
      }
    } else {
      bands.push({ kind: "solo", tiles: [tile("full")] });
    }
  }
  return bands;
}
