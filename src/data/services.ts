/*
  The four services, shared by the home "What we make, and what we hand over" rows and the
  /services pages. Every line of copy here comes from the home section
  (`line`, `accent`, `desc`) or restates it (`covers` lists what `desc` names;
  `h1` and `metaDescription` are keyword-focused versions of the same facts).
  Nothing is added that the site doesn't already say: no clients, timelines,
  prices or results beyond what is in `desc` and src/data/works.ts.

  `faqs` reuses only the Contact-page FAQs that genuinely apply to the
  service (src/data/faqs.ts); leave it empty and the page shows no FAQ.
  `related` links only to existing pages; project cards are filled from
  works.ts by slug, so their titles and labels match the Library.
*/

import type { FaqKey } from "@/data/faqs";

export interface ServiceRelated {
  /** A /work/<slug> project page (title and category come from works.ts)… */
  work?: string;
  /** …or another page on the site. */
  href?: string;
  label?: string;
  title?: string;
  copy?: string;
}

export interface Service {
  num: string;
  slug: string;
  name: string;
  line: string;
  accent: string;
  desc: string;
  /** Page H1 as [plain part, highlighted part]. */
  h1: [string, string];
  metaTitle: string;
  metaDescription: string;
  /** What the service covers, as named in `desc`. */
  covers: string[];
  related: ServiceRelated[];
  faqs: FaqKey[];
}

export const SERVICES_PATH = "/services";
export const servicePath = (s: Pick<Service, "slug">) => `${SERVICES_PATH}/${s.slug}`;

const LIBRARY: ServiceRelated = {
  href: "/library",
  label: "Library",
  title: "Browse the Library",
  copy: "AI-powered films, commercials, product visuals, and key art from Synkyn Studios.",
};

export const SERVICES: Service[] = [
  {
    num: "01",
    slug: "films",
    name: "Films",
    line: "Sequences for cinema,",
    accent: "built shot by shot",
    desc: "For feature films and trailers we build complete sequences, extend sets beyond what was physically constructed, and create period worlds that would be impractical to stage. A period world is held accurate to its time in its architecture, its costume and the quality of its light. The work is organised by shot, because that is where continuity is decided: a costume, a face or the direction of the light has to survive every cut around it. We carry each shot from previsualisation to final pixel, so that what was agreed on the boards is what arrives in the edit.",
    h1: ["AI Film Production ", "in Bengaluru"],
    metaTitle: "AI Film Production in Bengaluru | Synkyn Studios",
    metaDescription: "AI film production by Synkyn Studios, Bengaluru: full sequences, set extensions and period-accurate worlds, previs to final pixel, built shot by shot.",
    covers: ["Complete sequences and trailers", "Set extensions", "Period-accurate environments", "Finished shots, carried from previs to final pixel"],
    related: [LIBRARY],
    faqs: ["outsideIndia"],
  },
  {
    num: "02",
    slug: "brand-advertising",
    name: "Brand & Advertising",
    line: "Brand films and commercials,",
    accent: "delivered in days",
    desc: "We make product films, automotive and FMCG commercials, and the shorter cuts each platform requires. A product film is built around the product itself: its texture, its material and the way light falls across it. Nothing has to be built, shipped or lit on a stage, so the calendar shortens considerably: a 30-second spec ad takes us about 48 hours, from brief to finished film. That time can go back into the work as more versions, more markets and more rounds of refinement before release, and every film is finished to the standard an agency would expect to present.",
    h1: ["AI Brand Films & ", "Ad Production"],
    metaTitle: "AI Brand Films & Ad Production | Synkyn Studios",
    metaDescription: "AI brand films and ads from Synkyn Studios, Bengaluru: product films, automotive and FMCG spots, and platform-native cutdowns delivered in days.",
    covers: ["Product films", "Automotive and FMCG commercials", "Spec ads", "Platform-native cutdowns"],
    related: [{ work: "tata-sampann" }, { work: "tata-sampann-haldi" }, { work: "camel-crayons" }],
    faqs: ["projects", "outsideIndia"],
  },
  {
    num: "03",
    slug: "digital-print",
    name: "Digital & Print Campaigns",
    line: "Campaigns that hold",
    accent: "on every surface",
    desc: "A campaign rarely lives in one format. The same idea has to work as a vertical cut of a few seconds, a feed post, a poster and a printed catalogue, and it has to be recognisably one campaign in all of them. We produce the full set from a single locked palette and a single body of visual reference, so that colour, product and typography stay consistent from screen to print. Posters, one-sheets and catalogues are prepared print-ready, and each social cut is composed for the platform it will run on, not cropped from a master.",
    h1: ["AI Campaign Visuals for ", "Digital & Print"],
    metaTitle: "AI Campaign Visuals for Digital & Print | Synkyn Studios",
    metaDescription: "Digital and print campaign visuals by Synkyn Studios, Bengaluru: social cutdowns, print-ready posters and one-sheets, palette-locked end to end.",
    covers: ["Key art", "Posters and one-sheets", "Print campaigns and product catalogues", "Motion posters", "Social cutdowns"],
    related: [
      { href: "/printalbum", label: "Print Album", title: "See the Print Album", copy: "Our prints and creative works." },
      LIBRARY,
    ],
    faqs: ["projects", "outsideIndia"],
  },
  {
    num: "04",
    slug: "ai-vfx",
    name: "AI VFX & Set Extension",
    line: "Visual effects that cut in",
    accent: "unnoticed",
    desc: "For live-action productions we generate plates, extend crowds and environments, clean up shots, and make fixes that match the style of the footage around them. A crowd can be extended beyond the extras who were on set, and a location beyond the edge of what was built. Cleanup removes what should not be in the frame and refines what should. The measure of all of it is that nobody remarks on it: the generated material takes on the light, grain and lens character of the camera footage, and sits beside it in the edit without inviting a second look.",
    h1: ["AI VFX & ", "Set Extension"],
    metaTitle: "AI VFX & Set Extension Services | Synkyn Studios",
    metaDescription: "AI VFX by Synkyn Studios, Bengaluru: generative plates, crowd and environment extension, cleanup and style-consistent fixes for live action.",
    covers: ["Generative plates", "Crowd extension", "Environment and set extension", "Cleanup and frame refinement", "Style-matched fixes"],
    related: [{ work: "redbus" }, LIBRARY],
    faqs: ["outsideIndia"],
  },
];

export const serviceBySlug = (slug: string) => SERVICES.find((s) => s.slug === slug);
