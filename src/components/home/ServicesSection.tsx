import type { CSSProperties } from "react";

/*
  What we do: one row per service, one after another. Copy on one side, its
  own looping video on the other, fading out in an oval; the sides swap on
  every row (stacked, video first, on phones). Styles in
  styles/pages/home/services.css. Videos load as
  their panel approaches and only the panel on screen plays (servicesReel in
  behaviors/home/sections.ts).
*/

type Service = {
  num: string;
  name: string;
  line: string;
  accent: string;
  desc: string;
  /**
   * Vimeo id (+ optional `h` hash for unlisted videos), a start offset, and the
   * widest picture ratio in the footage (default 2.4, covers 2.39:1 letterboxed
   * shots; use 1.78 for footage that is full-frame 16:9 throughout).
   */
  video: { id: string; h?: string; start?: number; ratio?: number };
};

// TODO: swap each placeholder for that service's own reel.
const SHOWREEL = "1210886734";

const SERVICES: Service[] = [
  {
    num: "01",
    name: "Films",
    line: "Cinematic films,",
    accent: "built shot by shot",
    desc: "Full sequences, set extensions, and period-accurate worlds, previs to final pixel, built shot by shot with cinematic continuity.",
    video: { id: SHOWREEL, start: 0 },
  },
  {
    num: "02",
    name: "Brand & Advertising",
    line: "Brand films & ads,",
    accent: "delivered in days",
    desc: "Agency-polish product films, automotive and FMCG spots, and platform-native cutdowns delivered in days, not production quarters.",
    video: { id: SHOWREEL, start: 15 },
  },
  {
    num: "03",
    name: "Digital & Print Campaigns",
    line: "Campaigns that hold",
    accent: "on every surface",
    desc: "Cohesive campaign visuals across every surface, from platform-native social cutdowns to print-ready posters and one-sheets, palette-locked and pixel-perfect end to end.",
    video: { id: SHOWREEL, start: 30 },
  },
  {
    num: "04",
    name: "Storyboards & Previs",
    line: "Boards & previs",
    accent: "before the crew call",
    desc: "Director-ready boards and animatics that lock blocking, lensing, and tone before a single crew call is made.",
    video: { id: SHOWREEL, start: 45 },
  },
  {
    num: "05",
    name: "AI VFX & Set Extension",
    line: "AI VFX that cuts in",
    accent: "invisibly",
    desc: "Generative plates, crowd and environment extension, cleanup, and style-consistent fixes that cut into live-action invisibly.",
    video: { id: SHOWREEL, start: 60 },
  },
];

const videoSrc = ({ id, h, start }: Service["video"]) =>
  `https://player.vimeo.com/video/${id}?${h ? `h=${h}&` : ""}background=1&autoplay=1&autopause=0&loop=1&muted=1&controls=0&title=0&byline=0&portrait=0&playsinline=1&dnt=1&quality=540p${start ? `#t=${start}s` : ""}`;

export default function ServicesSection() {
  return (
    <section id="services" className="svc" aria-labelledby="svc-heading">
      <header className="svc-head">
        <p className="svc-eyebrow">The Pipeline</p>
        <h2 id="svc-heading" className="svc-heading">What do we do?</h2>
      </header>
      {SERVICES.map((s) => (
        <article key={s.num} className="svc-panel" aria-labelledby={`svc-title-${s.num}`}>
          <div className="svc-inner">
            <div className="svc-content">
              <p className="svc-pill">
                <span className="svc-pill-num">{s.num}</span>
                {s.name}
              </p>
              <h3 id={`svc-title-${s.num}`} className="svc-title">
                <span className="svc-title-line">{s.line}</span>
                <span className="svc-title-accent">{s.accent}</span>
              </h3>
              <p className="svc-desc">{s.desc}</p>
            </div>
            <div className="svc-stage" aria-hidden="true">
              <iframe suppressHydrationWarning className="svc-video" style={s.video.ratio ? ({ "--pic": s.video.ratio } as CSSProperties) : undefined} data-src={videoSrc(s.video)} title="" tabIndex={-1} frameBorder="0" allow="autoplay; fullscreen; picture-in-picture" />
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
