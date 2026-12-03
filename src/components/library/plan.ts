import type { Work } from "@/data/works";

export type TileSize = "big" | "small" | "third" | "half" | "full" | "portrait";
export type BandKind = "lead" | "trio" | "duo" | "solo" | "reel";

export interface Tile { work: Work; size: TileSize; index: number }
export interface Band { kind: BandKind; side?: "left" | "right"; tall?: boolean; tiles: Tile[] }

const REEL_MAX = 4;
const isPortrait = (w: Work) => w.ratio === "9:16";

/*
  Bands, top to bottom:
    lead  a big 16:9 tile and two small ones, alternating sides. When a 9:16
          film is waiting, it joins the band as a tall column three rows deep,
          the big tile over the two small ones beside it ("tall" lead)
    trio  three equal thirds
    duo   two halves (used for a run of 2 or 4, never three and a lone tile)
    solo  one film, centred (with a vertical film beside it, if one is waiting)
    reel  vertical films left over when there is no lead band to hold them
  Featured films come first and take the big tile.
*/
export function planBands(list: Work[]): Band[] {
  const ordered = [...list.filter((w) => w.feature), ...list.filter((w) => !w.feature)];
  const wide = ordered.filter((w) => !isPortrait(w));
  const tall = ordered.filter(isPortrait);
  const bands: Band[] = [];
  let i = 0; // next wide film
  let n = 0; // number shown on the tile, in reading order
  let next: "lead" | "trio" = "lead";
  let side: "left" | "right" = "left";
  const tile = (work: Work, size: TileSize): Tile => ({ work, size, index: n++ });
  const take = (size: TileSize) => tile(wide[i++], size);

  while (i < wide.length) {
    const run = wide.length - i;
    if (run >= 3 && (next === "lead" || tall.length > 0) && !(run === 4 && tall.length === 0)) {
      if (tall.length > 0) {
        // Reading order: big, the tall film beside it, then the two below.
        const big = take("big");
        const portrait = tile(tall.shift()!, "portrait");
        bands.push({ kind: "lead", side, tall: true, tiles: [big, portrait, take("small"), take("small")] });
      } else {
        bands.push({ kind: "lead", side, tiles: [take("big"), take("small"), take("small")] });
      }
      side = side === "left" ? "right" : "left";
      next = "trio";
    } else if (run === 4 || run === 2) {
      bands.push({ kind: "duo", tiles: [take("half"), take("half")] });
    } else if (run >= 3) {
      bands.push({ kind: "trio", tiles: [take("third"), take("third"), take("third")] });
      next = "lead";
    } else {
      // One wide film left: a waiting vertical film stands beside it, same height.
      const full = take("full");
      bands.push(tall.length > 0
        ? { kind: "solo", tall: true, tiles: [full, tile(tall.shift()!, "portrait")] }
        : { kind: "solo", tiles: [full] });
    }
  }

  while (tall.length > 0) {
    bands.push({ kind: "reel", tiles: tall.splice(0, REEL_MAX).map((w) => tile(w, "portrait")) });
  }
  return bands;
}
