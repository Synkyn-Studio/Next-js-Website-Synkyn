export default function FeaturedSection() {
  return (
    <section className="pf-section pf-section--overlap" id="pf-featured">
      <div className="pf-wrap">
        <div className="pf-head pf-reveal">
          <div>
            <p className="pf-head__eyebrow">Featured</p>
            <h2 className="pf-head__title">Spec projects</h2>
          </div>
          <p className="pf-head__note">These four are spec projects: campaigns we conceived and produced ourselves, without a commission from the brand. Select any tile to open its full gallery.</p>
        </div>
        <div className="pf-feat pf-reveal" id="pf-featured-grid" />
      </div>
    </section>
  );
}
