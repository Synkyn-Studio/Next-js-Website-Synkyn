/*
  About, section 2: "Our Story". An editorial spread, type only: the heading
  holds on the left while the three parts it names (what, who, why) are read
  on the right, each numbered and set off by a hairline.
*/

const PARTS = [
  {
    label: "What we make",
    body: (
      <>
        <strong>Synkyn Studios</strong>
        {" makes film and advertising with generative image and video tools. For cinema we build sequences, set extensions and trailers. For brands we make product films, commercials and the campaign imagery around them, from key art to printed catalogues. We also prepare storyboards and animatics before a shoot, and supply visual effects for live-action footage."}
      </>
    ),
  },
  {
    label: "Who we make it for",
    body: "Our clients are brand marketing teams, agencies, and the directors and producers of feature films, and the work is handled in the same manner for all of them. A film is planned before it is generated: blocking, lensing and tone are settled on boards, and characters, wardrobe and palette are locked so that they hold from the first shot to the last. Because nothing has to be built or shipped, we also work quickly: a 30-second spec ad takes about 48 hours from brief to finished film.",
  },
  {
    label: "Why",
    body: "Ambitious film has always been limited by what a budget and a calendar would allow, and many good ideas are made smaller to fit. Our aim is to remove that limit without lowering the standard, so that a brand, an agency or a filmmaker can have the film they had in mind, at the quality of cinema, in the time they actually have.",
  },
];

export default function OurStorySection() {
  return (
    <section aria-labelledby="sk3d-core-heading" className="sk3d-core-section" id="our-story">
      <div className="main-container">
        <div className="sk3d-story">
          <header className="sk3d-story__head" data-ns-animate="" data-offset="30">
            <span className="sk3d-eyebrow">Our Story</span>
            <h2 className="sk3d-core-title" id="sk3d-core-heading" style={{ textWrap: "balance" }}>
              What we make, who we make it for, <span>and why</span>
            </h2>
            <span className="sk3d-story__rule" aria-hidden="true" />
          </header>
          <ol className="sk3d-story__parts">
            {PARTS.map((part, i) => (
              <li key={part.label} className="sk3d-part" data-ns-animate="" data-offset="30" data-delay={String(0.08 * i)}>
                <div className="sk3d-part__meta">
                  <span className="sk3d-part__num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="sk3d-part__label">{part.label}</h3>
                </div>
                <p className={`sk3d-part__body${i === 0 ? " sk3d-part__body--lead" : ""}`}>{part.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
