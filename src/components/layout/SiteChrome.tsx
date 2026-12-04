/* Small fixed UI shared by every page. */

import { GTM_ID } from "@/lib/site";

export function BackToTopButton() {
  return (
    <button type="button" id="back-to-top-btn" className="back-to-top-btn" aria-label="Back to top">
      <svg className="back-to-top-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: "block", overflow: "visible", filter: "drop-shadow(0 0 4px rgba(255, 214, 51, 0.55))" }}>
        {/* Drawn symmetric about the box centre (x 12), raised half a unit so the pair reads as centred. */}
        <path d="M6 11.5l6-6 6 6" />
        <path d="M6 17.5l6-6 6 6" />
      </svg>
    </button>
  );
}

/** Gradual blur bar at the bottom of the viewport (built by behaviors/gradual-blur.ts). */
export function StickyBlurBar() {
  return (
    <div
      data-curve="bezier"
      data-div-count="5"
      data-duration="0.3s"
      data-easing="ease-out"
      data-exponential="true"
      data-gradual-blur=""
      data-height="7rem"
      data-opacity="1"
      data-position="bottom"
      data-show-on-scroll="50"
      data-strength="2"
      data-target="page"
      data-z-index="50"
      id="sticky-bar"
    />
  );
}

/** Google Tag Manager (noscript). */
export function GtmNoScript() {
  return (
    <noscript>
      <iframe src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`} height="0" width="0" style={{ display: "none", visibility: "hidden" }} />
    </noscript>
  );
}
