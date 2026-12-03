/* Google Maps embed of the Synkyn Studios place, and the same place (by its CID) in Google Maps. */
const MAP_EMBED = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d300.5989897838016!2d77.49049178101797!3d12.96104642362385!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae3f001d7c8a89%3A0x6f8c4212bc684f59!2sSynkyn%20Studios!5e1!3m2!1sen!2sin!4v1796288288829!5m2!1sen!2sin";
const MAP_PLACE = "https://www.google.com/maps?cid=8037872083187289945";

export default function StudioDetailsSection() {
  return (
    <section className="sk-c-section" aria-labelledby="sk-c-location-heading">
      <div className="sk-c-head">
        <span className="sk-c-eyebrow">Studio Presence</span>
        <h2 id="sk-c-location-heading">Where we are and how to reach us</h2>
        <p>Synkyn Studios works from Bengaluru, with clients in India and abroad. Email is the quickest way to reach us.</p>
      </div>
      <div className="sk-c-cards">
        {/* Card 1: Studio Location */}
        <div className="sk-c-card" tabIndex={0}>
          <div className="sk-c-card__inner">
            <div className="sk-c-card__glare" />
            <div className="sk-c-card__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
            </div>
            <p className="sk-c-card__label">Studio Headquarters</p>
            <h3 className="sk-c-card__value">Bengaluru, India</h3>
            <p className="sk-c-card__copy">Karnataka 560001, India</p>
            <span className="sk-c-card__arrow">Film and creative production studio</span>
          </div>
        </div>
        {/* Card 2: Direct Email */}
        <a href="mailto:contact@synkynstudios.com" className="sk-c-card js-email-cta">
          <div className="sk-c-card__inner">
            <div className="sk-c-card__glare" />
            <div className="sk-c-card__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect width="20" height="16" x="2" y="4" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
            </div>
            <p className="sk-c-card__label">Direct enquiries</p>
            <h3 className="sk-c-card__value">contact@synkynstudios.com</h3>
            <p className="sk-c-card__copy">For film work, commercials, campaign imagery, visual effects and partnerships. One address reaches the whole team.</p>
            <span className="sk-c-card__arrow">
              Email our team
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </span>
          </div>
        </a>
        {/* Card 3: Working Hours */}
        <div className="sk-c-card" tabIndex={0}>
          <div className="sk-c-card__inner">
            <div className="sk-c-card__glare" />
            <div className="sk-c-card__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </div>
            <p className="sk-c-card__label">Office hours</p>
            <h3 className="sk-c-card__value">Monday to Friday, 9:00 AM to 6:00 PM</h3>
            <p className="sk-c-card__copy">Indian Standard Time (IST, UTC+5:30). Messages sent outside these hours are answered on the next business day.</p>
            <span className="sk-c-card__arrow">Replies within one business day</span>
          </div>
        </div>
      </div>
      {/*
        The studio on the map: Google's own embed of the Synkyn Studios place,
        framed to match the cards. The place name and a link that opens it in
        Google Maps sit in a strip under the map, so nothing covers Google's own
        place card, controls or attribution.
      */}
      <figure className="sk-c-map" aria-labelledby="sk-c-map-name">
        <div className="sk-c-map__view">
          <iframe
            className="sk-c-map__embed"
            src={MAP_EMBED}
            title="Synkyn Studios on Google Maps"
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
          <span className="sk-c-map__shade" aria-hidden="true" />
        </div>
        <figcaption className="sk-c-map__bar">
          <span className="sk-c-map__pin" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
          </span>
          <span className="sk-c-map__text">
            <strong id="sk-c-map-name">Synkyn Studios</strong>
            <span>Bengaluru, India</span>
          </span>
          <a className="sk-c-map__open" href={MAP_PLACE} target="_blank" rel="noopener noreferrer">
            Open in Google Maps
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7 17 17 7" />
              <path d="M8 7h9v9" />
            </svg>
          </a>
        </figcaption>
      </figure>
    </section>
  );
}
