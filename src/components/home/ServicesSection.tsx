import type { CSSProperties } from "react";

/*
  What we do: one row per service, one after another. Copy on one side, its
  own looping video on the other, in a 16:9 window that fades out on all
  sides and reaches in under the copy; the sides swap on every row (stacked, video first, on phones). Styles in
  styles/pages/home/services.css. Cards 01-03 play their own loops
  (public/videos), AI VFX a Vimeo cut. Videos load as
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
   * Either a loop of our own in public/videos (`file`: "<name>" serves
   * <name>-loop.webm, <name>-loop.mp4 and <name>-poster.jpg), or a Vimeo id
   * (+ optional `h` hash for unlisted videos) and start offset. `ratio` is the
   * widest picture ratio in the footage (default 2.4, covers 2.39:1
   * letterboxed shots; 1.78 for footage that is full-frame 16:9 throughout).
   */
  video: { file: string; ratio?: number } | { id: string; h?: string; start?: number; ratio?: number };
  /** Optional "What we deliver" list shown under the description. */
  deliver?: string[];
};

// AI VFX still uses a cut from the showreel until it has its own loop.
const SHOWREEL = "1210886734";

const SERVICES: Service[] = [
  {
    num: "01",
    name: "Films",
    line: "Sequences for cinema,",
    accent: "built shot by shot",
    desc: "For feature films and trailers we build complete sequences, extend sets beyond what was physically constructed, and create period worlds that would be impractical to stage. The work is organised shot by shot, so that costume, faces and light hold across every cut, and each shot is carried from previs to final pixel.",
    video: { file: "01-films" },
    deliver: [
      "Complete sequences and trailers",
      "Set extensions",
      "Period-accurate environments",
      "Finished shots, carried from previs to final pixel",
    ],
  },
  {
    num: "02",
    name: "Brand & Advertising",
    line: "Brand films and commercials,",
    accent: "delivered in days",
    desc: "We make product films, automotive and FMCG commercials, and the shorter cuts each platform requires. Nothing has to be built, shipped or lit on a stage, so a 30-second spec ad takes us about 48 hours, from brief to finished film. That time goes back into versions and refinement.",
    video: { file: "02-brand" },
    deliver: ["Product films", "Automotive and FMCG commercials", "Spec ads", "Platform-native cutdowns"],
  },
  {
    num: "03",
    name: "Digital & Print Campaigns",
    line: "Campaigns that hold",
    accent: "on every surface",
    desc: "A campaign has to work as a vertical cut, a feed post, a poster and a printed catalogue, and remain recognisably one campaign in all of them. We produce the full set from a single locked palette, with print pieces prepared print-ready and each social cut composed for its platform.",
    video: { file: "03-campaigns" },
    deliver: ["Key art", "Posters and one-sheets", "Print campaigns and product catalogues", "Motion posters", "Social cutdowns"],
  },
  {
    num: "04",
    name: "AI VFX & Set Extension",
    line: "Visual effects that cut in",
    accent: "unnoticed",
    desc: "For live-action productions we generate plates, extend crowds and environments, clean up shots and make fixes that match the footage around them. The generated material takes on the light, grain and lens character of the camera footage, and sits beside it in the edit without inviting a second look.",
    video: { id: SHOWREEL, start: 60 },
    deliver: ["Generative plates", "Crowd extension", "Environment and set extension", "Cleanup and frame refinement", "Style-matched fixes"],
  },
];

const vimeoSrc = ({ id, h, start }: { id: string; h?: string; start?: number }) =>
  `https://player.vimeo.com/video/${id}?${h ? `h=${h}&` : ""}background=1&autoplay=1&autopause=0&loop=1&muted=1&controls=0&title=0&byline=0&portrait=0&playsinline=1&dnt=1&quality=720p${start ? `#t=${start}s` : ""}`;

/** 1 for headline lines up to 20 characters, smaller for longer ones so they still fit on one line. */
const titleScale = (s: Service) => {
  const longest = Math.max(s.line.length, s.accent.length);
  return longest > 20 ? +(20 / longest).toFixed(3) : 1;
};

export default function ServicesSection() {
  return (
    <section id="services" className="svc" aria-labelledby="svc-heading">
      <header className="svc-head">
        <p className="svc-eyebrow">The Pipeline</p>
        <h2 id="svc-heading" className="svc-heading">What we make, and what we hand over</h2>
      </header>
      {SERVICES.map((s) => (
        <article key={s.num} className="svc-panel" aria-labelledby={`svc-title-${s.num}`}>
          <div className="svc-inner">
            <div className="svc-content">
              <p className="svc-pill">
                <span className="svc-pill-num">{s.num}</span>
                {s.name}
              </p>
              <h3
                id={`svc-title-${s.num}`}
                className="svc-title"
                // Headline lines never wrap and are sized to the column; a line
                // longer than 20 characters is scaled down to still fit.
                style={titleScale(s) < 1 ? ({ "--svc-title-scale": titleScale(s) } as CSSProperties) : undefined}
              >
                <span className="svc-title-line">{s.line}</span>
                <span className="svc-title-accent">{s.accent}</span>
              </h3>
              <p className="svc-desc">{s.desc}</p>
              {s.deliver && (
                <div className="svc-deliver">
                  <p className="svc-deliver-label">What we deliver</p>
                  <ul className="svc-deliver-list">
                    {s.deliver.map((d) => <li key={d}>{d}</li>)}
                  </ul>
                </div>
              )}
            </div>
            <div className="svc-stage" aria-hidden="true">
              {"file" in s.video ? (
                // Nothing downloads until servicesReel asks (preload="none"); the poster shows until it plays.
                <video className="svc-video svc-video--file" style={s.video.ratio ? ({ "--pic": s.video.ratio } as CSSProperties) : undefined} poster={`/videos/${s.video.file}-poster.jpg`} muted loop playsInline preload="none" tabIndex={-1}>
                  {/* H.264 first: Safari also accepts the VP9 WebM, but many iPhones, iPads and Macs decode VP9 in software, which stutters. */}
                  <source src={`/videos/${s.video.file}-loop.mp4`} type='video/mp4; codecs="avc1"' />
                  <source src={`/videos/${s.video.file}-loop.webm`} type='video/webm; codecs="vp9"' />
                </video>
              ) : (
                <iframe suppressHydrationWarning className="svc-video" style={s.video.ratio ? ({ "--pic": s.video.ratio } as CSSProperties) : undefined} data-src={vimeoSrc(s.video)} title="" tabIndex={-1} frameBorder="0" allow="autoplay; fullscreen; picture-in-picture" />
              )}
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
