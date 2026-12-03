/*
  Library card. Its size comes from the grid planner (plan.ts); click,
  keyboard and hover-preview behaviour are attached by
  behaviors/library/library.ts using the card's data-id.
*/

import type { CSSProperties, ReactNode } from "react";
import SafeImg from "@/components/ui/SafeImg";
import { getYouTubeId, getYouTubeThumbnail, type Work } from "@/data/works";
import { IK_CARD, ikImage } from "@/lib/imagekit";
import type { TileSize } from "./plan";

const FILL_STYLE = { objectFit: "cover", objectPosition: "center", display: "block" } as const;
const INSTAGRAM_FALLBACK = "https://ik.imagekit.io/mkzeqs9lt/For-Website-Synkyn/skorman_web.png";

function FillThumb({ src, alt }: { src: string; alt: string }) {
  return <SafeImg src={ikImage(src, IK_CARD)} alt={alt} className="absolute inset-0 w-full h-full" style={FILL_STYLE} loading="lazy" />;
}
const InstagramShade = () => <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors duration-300" />;

function media(work: Work): { badge: string; node: ReactNode } {
  const first = work.sources[0];
  const thumb = work.thumbnail || (first && first.thumbnail);
  if (thumb) {
    const badge = work.tag || (first.type === "youtube" ? "YouTube" : first.type === "instagram" ? "Instagram" : first.type === "video" || first.type === "vimeo" ? "Video" : "Photo");
    return { badge, node: <><FillThumb src={thumb} alt={work.title} />{first.type === "instagram" && <InstagramShade />}</> };
  }
  if (!first) return { badge: "", node: null };
  switch (first.type) {
    case "youtube": {
      const id = getYouTubeId(first.src);
      return {
        badge: work.tag || "YouTube",
        node: id ? <FillThumb src={getYouTubeThumbnail(id)} alt={work.title} /> : <div className="absolute inset-0 w-full h-full" style={{ background: "linear-gradient(135deg,#ff0000 0%,#8b0000 100%)" }} />,
      };
    }
    case "instagram":
      return { badge: work.tag || "Instagram", node: <><FillThumb src={INSTAGRAM_FALLBACK} alt={work.title} /><InstagramShade /></> };
    case "vimeo":
      return { badge: work.tag || "Video", node: <div className="absolute inset-0 w-full h-full" style={{ background: "linear-gradient(135deg,#101010 0%,#000 100%)" }} /> };
    case "video":
      return { badge: work.tag || "Video", node: <video src={first.src} autoPlay loop muted playsInline preload="metadata" className="absolute inset-0 w-full h-full object-cover" /> };
    default:
      return { badge: work.tag || "Photo", node: <FillThumb src={first.src} alt={work.title} /> };
  }
}

/** The first bold line of the description, e.g. "Dragon Glimpse (Telugu)". */
function subtitle(work: Work) {
  const m = work.description.match(/<strong>([^<]+)<\/strong>/);
  return m ? m[1].replace(/&amp;/g, "&").trim() : "";
}

const pad = (n: number) => String(n).padStart(2, "0");

export default function WorkCard({ work, size, index, total, order = 0 }: { work: Work; size: TileSize; index: number; total: number; order?: number }) {
  // Stagger for the fade-in when a filter changes (works.css).
  const style = { "--i": order } as CSSProperties;
  const { badge, node } = media(work);
  const label = work.sources.length > 1 ? `${badge} (1/${work.sources.length})` : badge;
  // Large tiles carry the subtitle as well as the title.
  const sub = size === "big" || size === "half" || size === "full" ? subtitle(work) : "";
  const className = `group bento-item lib-tile lib-tile--${size}`;
  const inner = (
    <>
      {node}
      <span className="bento-item__badge lib-tile__badge">{label}</span>
      <span className="lib-tile__index" aria-hidden="true">{pad(index + 1)} <i>/ {pad(total)}</i></span>
      <div className="bento-item__overlay lib-tile__overlay">
        <div className="lib-tile__text">
          <p className="lib-tile__cat">{work.spec ? `${work.category} · Independent concept` : work.category}</p>
          <h3 className="lib-tile__title">{work.title}</h3>
          {sub && sub !== work.title && <p className="lib-tile__sub">{sub}</p>}
        </div>
      </div>
    </>
  );
  // Films with their own page are real links (crawlable, open-in-new-tab, Back works);
  // library.ts still opens the quick-view modal on a plain click.
  if (work.slug) {
    return (
      <a href={`/work/${work.slug}`} className={className} data-id={work.id} style={style}>
        {inner}
      </a>
    );
  }
  return (
    <div className={className} data-id={work.id} style={style} role="button" tabIndex={0} aria-label={work.title}>
      {inner}
    </div>
  );
}
