export default function OurStorySection() {
  return (
    <section aria-labelledby="sk3d-core-heading" className="sk3d-core-section" id="our-story">
      <div className="main-container">
        <div className="sk3d-core-grid">
          <div className="sk3d-core-copy">
            <span className="sk3d-eyebrow">Our Story</span>
            <h2 className="sk3d-core-title" id="sk3d-core-heading" style={{ textWrap: "balance" }}>What we make, who we make it for, and why</h2>
            <p className="sk3d-core-lead">
              <strong>Synkyn Studios</strong>
              {" makes film and advertising with generative image and video tools, for brands, agencies and filmmakers who need the result to stand beside traditionally produced work. Conventional production is slow and costly for sound reasons: sets are built, crews travel and light is waited for. Generative tools remove much of that time and cost. They do not remove the need for direction, and direction is where this studio puts its effort."}
            </p>
            <p className="sk3d-core-lead">
              What we create falls into five kinds of work. For cinema, we build complete sequences, set extensions and period worlds for feature films and trailers. For brands, we make product films and commercials, with the shorter cuts each platform requires. For campaigns, we produce key art, posters, catalogues and motion posters that hold together from screen to print. Before a shoot, we prepare storyboards and animatics. And for live-action productions we supply visual effects: generated plates, crowd and environment extension, and cleanup.
            </p>
            <p className="sk3d-core-lead">
              Three kinds of client come to us. Brand marketing teams come for films and campaigns they can release quickly and in many versions. Agency creatives and producers come when an idea is larger than its budget or its deadline, or when a concept has to be seen as a film before it can be sold. Directors, film producers and production houses come for sequences, previs and effects that would be impractical or too slow to achieve on set.
            </p>
            <p className="sk3d-core-lead">
              Whoever the client is, the work is handled in the same manner. A film is planned before it is generated: blocking, lensing and tone are settled on boards, and characters, wardrobe and palette are locked so that they hold from the first shot to the last. Because nothing has to be built or shipped, we can also work quickly. A 30-second spec ad takes about 48 hours from brief to finished film, and that speed leaves room for more versions and more refinement before release.
            </p>
            <p className="sk3d-core-lead">
              The problem we set out to solve is that ambitious film has always been limited by what a budget and a calendar would allow, and many good ideas are made smaller to fit. Our aim is to remove that limit without lowering the standard, so that a brand, an agency or a filmmaker can have the film they had in mind, at the quality of cinema, in the time they actually have.
            </p>
          </div>
          <div className="sk3d-stage">
            <div className="sk3d-stage__glow" aria-hidden="true" />
            <figure className="sk3d-logo-plate">
              <img alt="Synkyn Studios creative spark emblem" src="/images/spark-hq.webp" width={853} height={1000} loading="lazy" decoding="async" />
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
