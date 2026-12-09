/*
  Library works (previously the `worksData` array inside library.html).
  `description` is trusted, hand-written HTML shown in the media modal.
*/

export type WorkSourceType = "vimeo" | "youtube" | "instagram" | "image" | "video";

export interface WorkSource {
  type: WorkSourceType;
  src: string;
  thumbnail?: string;
}

export interface Work {
  id: string;
  title: string;
  category: string;
  tag?: string;
  ratio?: "9:16" | "16:9";
  thumbnail?: string;
  description: string;
  sources: WorkSource[];
  /**
   * Optional brand logo (image URL, e.g. ImageKit). Shown above the category in
   * the Library modal and on the project page; leave it out and nothing shows.
   */
  logo?: string;
  /** URL slug of the project's own page (/work/<slug>); only set for verified films Synkyn worked on. */
  slug?: string;
  /** Opens the Library as the large lead tile (components/library/plan.ts); the rest keep their order. */
  feature?: boolean;
  /** Small print under the details in the modal and on the project page (e.g. a spec film's non-affiliation line). */
  note?: string;
  /** Independent concept work, not commissioned by the brand shown. Labelled as such wherever it appears. */
  spec?: boolean;
  /** Share image for the project page's link previews (1200x630 JPG in public/og/work). Without it the thumbnail is used. */
  og?: string;
  /** Title and description for the project page's <title>, search snippet and link previews. */
  seo?: { title: string; description: string };
  /** Publish date and length (from Vimeo or YouTube), used for VideoObject structured data. */
  published?: { uploadDate: string; seconds: number };
}

/**
 * Every Library work, in page order. The grid lays them out in bands
 * (components/library/plan.ts); set ratio "9:16" on a vertical film and it
 * joins a reel row of verticals.
 */
export const WORKS: Work[] = [
  {
    id: "work-nbk111",
    slug: "nbk111",
    og: "/og/work/nbk111-v3.jpg",
    title: "NBK111",
    category: "Film / Trailer",
    tag: "YouTube",
    description: "<strong>NBK 111: Entry of an Era</strong><br><br><strong>Starring:</strong> Nandamuri Balakrishna<br><strong>Directed by:</strong> Gopichand Malineni<br><strong>Cinematography:</strong> Arvind S. Kashyap<br><strong>Music:</strong> S. Thaman<br><strong>Production:</strong> Vriddhi Cinemas<br><strong>What we made:</strong> One scene in the Entry of an Era teaser, made in hybrid form: footage shot on set, extended and completed with generated visual effects, and composited so that the two read as a single shot.<br><strong>Status:</strong> In progress. Our work on NBK111 continues, and with it our experiments in generative visual effects for live-action footage on a feature film.",
    sources: [{ type: "youtube", src: "https://youtu.be/3u_wE0ocFus?si=JHUwwCjkXAab_VFG" }],
  },
  {
    id: "work-america-america-2",
    slug: "america-america-2",
    og: "/og/work/america-america-2-v3.jpg",
    seo: {
      title: "America America 2 | Film / Trailer | Synkyn Studios",
      description: "America America 2: Official Trailer. Starring Nirup, Shanvi & Pruthvi. Directed by Nagathihalli Chandrashekhar.",
    },
    title: "America America 2",
    thumbnail: "/images/works/america-america-2.avif",
    category: "Film / Trailer",
    tag: "YouTube",
    ratio: "16:9",
    description: "<strong>America America 2: Official Trailer</strong><br><br><strong>Starring:</strong> Nirup, Shanvi &amp; Pruthvi<br><strong>Directed by:</strong> Nagathihalli Chandrashekhar",
    sources: [{ type: "youtube", src: "https://youtu.be/vWa2Z-wlSfs" }],
  },
  {
    id: "work-dragon",
    title: "Dragon",
    category: "Film / Trailer",
    tag: "YouTube",
    ratio: "16:9",
    description: "<strong>Dragon Glimpse (Telugu)</strong><br><br><strong>Featuring:</strong> NTR, Anil Kapoor & Rukmini Vasanth<br><strong>Music:</strong> Ravi Basrur<br><strong>Directed by:</strong> Prashanth Neel<br><strong>What we made:</strong> A one-minute sequence of generated footage in the Dragon glimpse: the atmospheric and establishing shots, the B-roll, that lay out the film’s world before its characters enter it. Every shot was made to the scale, darkness and texture of the footage it is cut against, so that the sequence belongs to the world of the film.<br><strong>Status:</strong> Our work on the film continues.",
    sources: [{ type: "youtube", src: "https://youtu.be/FlOzIM7Yov4?si=pdGIj50dAFhKnGQ5" }],
  },
  {
    id: "work-red-bus",
    slug: "redbus",
    og: "/og/work/redbus-v3.jpg",
    published: { uploadDate: "2026-07-08T12:07:41+05:30", seconds: 20 },
    seo: {
      title: "RedBus | AI VFX | Synkyn Studios",
      description: "Generative cleanup, frame refinement and photorealistic enhancement by Synkyn Studios on four clips of live-action footage for RedBus.",
    },
    title: "RedBus",
    logo: "data:image/png;base64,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",
    category: "AI VFX",
    tag: "Film",
    thumbnail: "https://ik.imagekit.io/mkzeqs9lt/For-Website-Synkyn/For%20Album/Album%20Covers/redbuss.png?updatedAt=1784389746357",
    description: "<strong>Generative cleanup</strong><br><br><strong>Craft:</strong> Generative visual effects on live-action footage<br><strong>What we made:</strong> Cleanup and refinement on four clips of live-action footage for RedBus. We removed what did not belong in the frame, refined the frames that needed it, and matched each correction to the footage around it, so that the finished shots read as they were filmed.<br><strong>Focus:</strong> Seamless cleanup, frame refinement and photorealistic enhancement.",
    sources: [
      { type: "vimeo", src: "https://player.vimeo.com/video/1208148385" },
      { type: "vimeo", src: "https://player.vimeo.com/video/1208148389" },
      { type: "vimeo", src: "https://player.vimeo.com/video/1208148384" },
      { type: "vimeo", src: "https://player.vimeo.com/video/1208148386" },
    ],
  },
  {
    id: "work-tata-sampann",
    slug: "tata-sampann",
    og: "/og/work/tata-sampann-v3.jpg",
    published: { uploadDate: "2026-07-18T11:28:54+05:30", seconds: 4 },
    seo: {
      title: "Tata Sampann | Ad Film | Synkyn Studios",
      description: "Two short films and a still made by Synkyn Studios for the product window of a Tata Sampann dal commercial.",
    },
    title: "Tata Sampann",
    logo: "https://www.tataconsumer.com/brands/foods/tata-sampann/cfa-details/images/tata%20sampan%20logo%20png.png",
    category: "Ad Film",
    tag: "Film",
    thumbnail: "https://ik.imagekit.io/mkzeqs9lt/For-Website-Synkyn/For%20Album/Tata%20Cover%20for%20web.png?updatedAt=1783526676609",
    description: "<strong>Dal product window</strong><br><br><strong>Brand:</strong> Tata Sampann<br><strong>What we made:</strong> Two short films and one still for the product window of a Tata Sampann dal commercial: the passage of the ad in which the dal itself is shown in close view and the claim about it is made.<br><strong>Focus:</strong> The texture of the unpolished grain, the richness of its colour, and the everyday appeal of a premium dal.",
    sources: [
      { type: "vimeo", src: "https://player.vimeo.com/video/1211044048" },
      { type: "image", src: "https://ik.imagekit.io/mkzeqs9lt/For-Website-Synkyn/For%20Album/pw%20dal%202.png?updatedAt=1783526325276" },
      { type: "vimeo", src: "https://player.vimeo.com/video/1208145520" },
    ],
  },
  {
    id: "work-418",
    slug: "418-the-last-warning",
    og: "/og/work/418-the-last-warning-v3.jpg",
    feature: true,
    published: { uploadDate: "2026-10-04T22:37:08-07:00", seconds: 211 },
    seo: {
      title: "#418: The Last Warning | Feature Film | Synkyn Studios",
      description: "Visual cleanup and additional generated visuals by Synkyn Studios for #418: The Last Warning, presented by Prashanth Neel and produced by Mythri Movie Makers. Now streaming on Netflix.",
    },
    title: "#418: The Last Warning",
    category: "Feature Film · AI VFX",
    tag: "YouTube",
    ratio: "16:9",
    thumbnail: "/images/works/418.avif",
    description: "<strong>#418: Official Trailer (Hindi)</strong><br><br><strong>Presented by:</strong> Prashanth Neel<br><strong>Written &amp; directed by:</strong> Kirtan Nadagouda<br><strong>Production:</strong> Mythri Movie Makers<br><strong>In cinemas:</strong> 23 October 2026<br><strong>Now streaming:</strong> Netflix<br><strong>What we made:</strong> Visual cleanup and additional generated visuals across the film, each matched to the footage around it. Two moments were generated outright: a person walking through a flock of pigeons, in a scene that was filmed with no pigeons in it, and an unborn child kicking visibly from inside its mother’s belly.<br><strong>Credit:</strong> Synkyn Studios is credited, with its logo, in the film’s end titles.<br><strong>Focus:</strong> Additions that hold up on a cinema screen and stay inside the film’s horror, without drawing the eye to themselves.",
    sources: [
      { type: "youtube", src: "https://youtu.be/SoTw56f1-OA" },
      { type: "image", src: "/images/works/418/breakdown-1.webp" },
      { type: "image", src: "/images/works/418/breakdown-2.webp" },
      { type: "image", src: "/images/works/418/breakdown-3.webp" },
      { type: "image", src: "/images/works/418/breakdown-4.webp" },
      { type: "image", src: "/images/works/418/breakdown-5.webp" },
    ],
  },
  {
    id: "work-head",
    slug: "head",
    og: "/og/work/head-v3.jpg",
    spec: true,
    published: { uploadDate: "2026-12-02T08:32:08", seconds: 62 },
    seo: {
      title: "HEAD | Spec Ad Film | Synkyn Studios",
      description: "A one-minute spec film by Synkyn Studios for HEAD, from the ski slope to the court. An independent concept, not commissioned by or affiliated with the brand.",
    },
    title: "HEAD",
    logo: "/images/logos/head.webp",
    category: "Spec Ad Film",
    tag: "Film",
    ratio: "16:9",
    thumbnail: "/images/works/head-master-cut.webp",
    description: "<strong>A spec film for HEAD</strong><br><br><strong>Brand:</strong> HEAD<br><strong>Concept:</strong> A one-minute comedy that follows a player from his armchair, through city traffic and down a stadium corridor, on his way to the match of his life, and onto the wrong court.<br><strong>What we made:</strong> The whole film, as an independent concept without a commission from the brand: the idea and the script, one character held from the first shot to the last, the ski slope, the street, the courts and the stadium, every generated shot and the final edit. HEAD’s racquet, bag and shoes stay true to the products in close-up throughout.<br><strong>Focus:</strong> HEAD’s two worlds, the mountain and the court, in a single minute, with the products carried through every scene and the comic timing a sports film depends on.",
    note: "Not commissioned by or affiliated with HEAD.",
    sources: [{ type: "vimeo", src: "https://player.vimeo.com/video/1252030513" }],
  },
  // Vertical (9:16) film: a tall tile in the Library grid, under the "Social media" filter.
  {
    id: "work-marshall",
    slug: "marshall",
    og: "/og/work/marshall-v3.jpg",
    spec: true,
    published: { uploadDate: "2026-12-04T02:58:51", seconds: 35 },
    seo: {
      title: "Marshall | Spec Ad Film | Synkyn Studios",
      description: "A 35-second spec film by Synkyn Studios for Marshall: an evening at home, changed by a turn of the dial. An independent concept, not commissioned by or affiliated with the brand.",
    },
    title: "Marshall",
    category: "Spec Ad Film",
    tag: "Film",
    ratio: "16:9",
    thumbnail: "/images/works/marshall.webp",
    description: "<strong>A spec film for Marshall</strong><br><br><strong>Brand:</strong> Marshall<br><strong>Format:</strong> 35 seconds<br><strong>Concept:</strong> A thirty-five-second story in a city apartment at dusk. One woman is cooking ramen when the other comes home worn out and sinks into the sofa. A turn of the Marshall’s dial fills the room with music, and the evening becomes a dance across the living room and a shared bowl at the kitchen counter.<br><strong>What we made:</strong> The whole film, as an independent concept without a commission from the brand: the idea and the story, two characters held from the first shot to the last, the apartment and its evening light, every generated shot, the grade and the final edit. The Marshall speaker stays true to the product in close-up, down to its brass dials and script logo.<br><strong>Focus:</strong> Music as the thing that changes a room: a small, familiar moment at home, carried by warm light and a single gesture, with the speaker at the centre of the story rather than placed in front of it.",
    note: "Not commissioned by or affiliated with Marshall.",
    sources: [{ type: "vimeo", src: "https://player.vimeo.com/video/1252622721" }],
  },
  {
    id: "work-camel-2",
    slug: "camel-crayons",
    og: "/og/work/camel-crayons-v3.jpg",
    spec: true,
    published: { uploadDate: "2026-07-10T13:30:58+05:30", seconds: 41 },
    seo: {
      title: "Camel | Spec Ad Film | Synkyn Studios",
      description: "A 41-second spec film by Synkyn Studios that reimagines the world of Camel crayons. An independent concept, not commissioned by the brand.",
    },
    title: "Camel",
    logo: "https://companieslogo.com/img/orig/KOKUYOCMLN.NS_BIG-a8b32293.png?t=1731048476",
    category: "Spec Ad Film",
    tag: "Film",
    thumbnail: "https://ik.imagekit.io/mkzeqs9lt/For-Website-Synkyn/For%20Album/Album%20Covers/hf_20260303_194843_2dc8f410-cfc2-417f-9dbd-b15e9bdd28c6.png?updatedAt=1784389455208",
    description: "<strong>A spec film for Camel crayons</strong><br><br><strong>Concept:</strong> The world of Camel crayons, reimagined as a 41-second film.<br><strong>What we made:</strong> The whole film, as an independent concept without a commission from the brand: the idea, the design of its world, every generated shot and the final edit.",
    sources: [{ type: "vimeo", src: "https://player.vimeo.com/video/1208876567" }],
  },
  {
    id: "work-tata-sampann-haldi",
    slug: "tata-sampann-haldi",
    og: "/og/work/tata-sampann-haldi-v3.jpg",
    published: { uploadDate: "2026-10-13T08:37:17+05:30", seconds: 20 },
    seo: {
      title: "Tata Sampann Haldi | Ad Film | Synkyn Studios",
      description: "A 20-second commercial by Synkyn Studios for Tata Sampann turmeric powder with natural oils.",
    },
    title: "Tata Sampann Haldi",
    logo: "https://www.tataconsumer.com/brands/foods/tata-sampann/cfa-details/images/tata%20sampan%20logo%20png.png",
    category: "Ad Film",
    tag: "Film",
    ratio: "16:9",
    thumbnail: "https://ik.imagekit.io/mkzeqs9lt/13-10-26/haldi%20thumbnail.png?updatedAt=1791894471499",
    description: "<strong>Commercial for Tata Sampann Haldi</strong><br><br><strong>Brand:</strong> Tata Sampann<br><strong>Product:</strong> Turmeric powder with natural oils<br><strong>What we made:</strong> A 20-second commercial for the turmeric powder, shown here with a second film from the same set. Both are built around the golden colour of the turmeric, which the line names.<br><strong>Line:</strong> “Har baar, har mausam, Sunehri haldi.”",
    sources: [
      { type: "vimeo", src: "https://player.vimeo.com/video/1235394944" },
      { type: "vimeo", src: "https://player.vimeo.com/video/1235396466" },
    ],
  },
  {
    id: "work-dharmayana",
    slug: "dharmayana",
    og: "/og/work/dharmayana-v3.jpg",
    published: { uploadDate: "2026-12-03T04:54:44", seconds: 30 },
    seo: {
      title: "Dharmāyana | Social Film | Synkyn Studios",
      description: "A thirty-second vertical film by Synkyn Studios for Dharmāyana, made for social media to show the product in use.",
    },
    title: "Dharmāyana",
    logo: "/images/logos/dharmayana.webp",
    category: "Social Media",
    tag: "Reel",
    ratio: "9:16",
    thumbnail: "/images/works/dharmayana.webp",
    description: "<strong>A social film for Dharmāyana</strong><br><br><strong>Brand:</strong> Dharmāyana<br><strong>Format:</strong> Vertical 9:16, 30 seconds<br><strong>Concept:</strong> A thirty-second film that shows the product by letting the viewer take part in it. Rather than explain what Dharmāyana does, the film places it in a person’s hands and invites the viewer to follow each moment as it unfolds.<br><strong>What we made:</strong> The whole film for the brand: the idea, one character held from the first shot to the last, every generated shot and the final edit, composed for the vertical screen.<br><strong>Focus:</strong> A product demonstration that holds its place in a fast-moving feed: clear from its opening seconds, easy to follow from one moment to the next, and set in a world that suits the brand’s name and character.",
    sources: [{ type: "vimeo", src: "https://player.vimeo.com/video/1252316968" }],
  },
];

/** A work is only shown once it has a title and at least one real source (no empty placeholder cards). */
export const isPublished = (w: Work) => !!w.title.trim() && w.sources.some((src) => !!src.src);

/** Every card on the Library page, in order. */
export const ALL_WORKS: Work[] = WORKS.filter(isPublished);

export function getYouTubeId(url: string) {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|v\/))([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}
export const getYouTubeThumbnail = (videoId: string) => `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
export function getInstagramShortcode(url: string) {
  const m = url.match(/instagram\.com\/(?:p|reel)\/([A-Za-z0-9_-]+)/);
  return m ? m[1] : null;
}
export function getVimeoId(url: string) {
  const m = String(url).match(/vimeo\.com\/(?:video\/)?(\d+)/) || String(url).match(/(\d{6,})/);
  return m ? m[1] : null;
}

/** Works that have their own project page, in Library order. */
export const PROJECT_WORKS: Work[] = ALL_WORKS.filter((w) => !!w.slug);
