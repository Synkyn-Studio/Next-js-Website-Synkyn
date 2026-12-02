/*
  The five services, shared by the home "What do we do?" rows and the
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
    line: "Cinematic films,",
    accent: "built shot by shot",
    desc: "Full sequences, set extensions, and period-accurate worlds, previs to final pixel, built shot by shot with cinematic continuity.",
    h1: ["AI Film Production ", "in Bengaluru"],
    metaTitle: "AI Film Production in Bengaluru | Synkyn Studios",
    metaDescription: "AI film production by Synkyn Studios, Bengaluru: full sequences, set extensions and period-accurate worlds, previs to final pixel, built shot by shot.",
    covers: ["Full sequences", "Set extensions", "Period-accurate worlds"],
    related: [LIBRARY],
    faqs: ["outsideIndia"],
  },
  {
    num: "02",
    slug: "brand-advertising",
    name: "Brand & Advertising",
    line: "Brand films & ads,",
    accent: "delivered in days",
    desc: "Agency-polish product films, automotive and FMCG spots, and platform-native cutdowns delivered in days, not production quarters.",
    h1: ["AI Brand Films & ", "Ad Production"],
    metaTitle: "AI Brand Films & Ad Production | Synkyn Studios",
    metaDescription: "AI brand films and ads from Synkyn Studios, Bengaluru: product films, automotive and FMCG spots, and platform-native cutdowns delivered in days.",
    covers: ["Product films", "Automotive & FMCG spots", "Platform-native cutdowns"],
    related: [{ work: "tata-sampann" }, { work: "tata-sampann-haldi" }, { work: "camel-crayons" }],
    faqs: ["projects", "outsideIndia"],
  },
  {
    num: "03",
    slug: "digital-print",
    name: "Digital & Print Campaigns",
    line: "Campaigns that hold",
    accent: "on every surface",
    desc: "Cohesive campaign visuals across every surface, from platform-native social cutdowns to print-ready posters and one-sheets, palette-locked and pixel-perfect end to end.",
    h1: ["AI Campaign Visuals for ", "Digital & Print"],
    metaTitle: "AI Campaign Visuals for Digital & Print | Synkyn Studios",
    metaDescription: "Digital and print campaign visuals by Synkyn Studios, Bengaluru: social cutdowns, print-ready posters and one-sheets, palette-locked end to end.",
    covers: ["Platform-native social cutdowns", "Print-ready posters", "One-sheets"],
    related: [
      { href: "/printalbum", label: "Print Album", title: "See the Print Album", copy: "Our prints and creative works." },
      LIBRARY,
    ],
    faqs: ["projects", "outsideIndia"],
  },
  {
    num: "04",
    slug: "storyboards-previs",
    name: "Storyboards & Previs",
    line: "Boards & previs",
    accent: "before the crew call",
    desc: "Director-ready boards and animatics that lock blocking, lensing, and tone before a single crew call is made.",
    h1: ["AI Storyboards & ", "Film Previs"],
    metaTitle: "AI Storyboards & Film Previs | Synkyn Studios",
    metaDescription: "AI storyboards and previs by Synkyn Studios, Bengaluru: director-ready boards and animatics that lock blocking, lensing and tone before the crew call.",
    covers: ["Director-ready storyboards", "Animatics", "Blocking, lensing & tone"],
    related: [LIBRARY],
    faqs: ["outsideIndia"],
  },
  {
    num: "05",
    slug: "ai-vfx",
    name: "AI VFX & Set Extension",
    line: "AI VFX that cuts in",
    accent: "invisibly",
    desc: "Generative plates, crowd and environment extension, cleanup, and style-consistent fixes that cut into live-action invisibly.",
    h1: ["AI VFX & ", "Set Extension"],
    metaTitle: "AI VFX & Set Extension Services | Synkyn Studios",
    metaDescription: "AI VFX by Synkyn Studios, Bengaluru: generative plates, crowd and environment extension, cleanup and style-consistent fixes for live action.",
    covers: ["Generative plates", "Crowd & environment extension", "Cleanup & style-consistent fixes"],
    related: [{ work: "redbus" }, LIBRARY],
    faqs: ["outsideIndia"],
  },
];

export const serviceBySlug = (slug: string) => SERVICES.find((s) => s.slug === slug);
