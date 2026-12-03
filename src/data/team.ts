/* The team shown in the About page chroma grid. A card without `photo` shows the person's initials until a photo is added. */

export interface TeamMember {
  name: string;
  role: string;
  photo?: string;
  alt: string;
  accent: string;
  /** Profile links shown on the card, in order. */
  profiles: { kind: "imdb" | "linkedin"; href: string }[];
}

export const TEAM: TeamMember[] = [
  {
    name: "Dhiraj Kishore",
    role: "Co-founder",
    photo: "/images/album/Dhiraj.webp",
    alt: "Dhiraj Kishore - Co-founder of Synkyn Studios",
    accent: "#06b6d4",
    profiles: [
      { kind: "imdb", href: "https://www.imdb.com/name/nm14718630/?ref_=ext_shr_lnk" },
      { kind: "linkedin", href: "https://www.linkedin.com/in/dhiraj-kishore-3a5872393/" },
    ],
  },
  {
    name: "Deepen Ingale",
    role: "Co-founder",
    photo: "/images/album/Deepen.webp",
    alt: "Deepen Ingale - Co-founder of Synkyn Studios",
    accent: "#3b82f6",
    profiles: [
      { kind: "imdb", href: "https://www.imdb.com/name/nm14715534/" },
      { kind: "linkedin", href: "https://www.linkedin.com/in/deepeningale/" },
    ],
  },
  {
    name: "Pruthvij Prabhu",
    role: "Senior GenAI Artist",
    photo: "/images/album/Pruthvij.webp",
    alt: "Pruthvij Prabhu - Senior GenAI Artist at Synkyn Studios",
    accent: "#a855f7",
    profiles: [{ kind: "linkedin", href: "https://www.linkedin.com/in/pruthvij-v-prabhu-b58bb6299/" }],
  },
  {
    name: "Pruthviraj Dodomani",
    role: "AI VFX Specialist",
    photo: "/images/album/Prithviraj.webp",
    alt: "Pruthviraj Dodomani - AI VFX Specialist at Synkyn Studios",
    accent: "#ef4444",
    profiles: [{ kind: "imdb", href: "https://www.imdb.com/name/nm14892718/" }],
  },
  {
    name: "Rishi Kumar",
    role: "Creative Generalist & Growth Strategist",
    photo: "/images/album/Rishi.webp",
    alt: "Rishi Kumar - Creative Generalist & Growth Strategist at Synkyn Studios",
    accent: "#f59e0b",
    profiles: [{ kind: "linkedin", href: "https://www.linkedin.com/in/rishi-kumar-9970a8322/" }],
  },
  {
    name: "Karthikeyan V",
    role: "Video Editor / Gen AI Artist",
    photo: "/images/album/Karthik.webp",
    alt: "Karthikeyan V - Video Editor / Gen AI Artist at Synkyn Studios",
    accent: "#ec4899",
    profiles: [{ kind: "linkedin", href: "https://www.linkedin.com/in/karthikeyanv2105/" }],
  },
  {
    name: "Prajwal A Bhandagi",
    role: "Web Developer",
    photo: "/images/album/Prajwal.webp",
    alt: "Prajwal A Bhandagi - Web Developer at Synkyn Studios",
    accent: "#22c55e",
    profiles: [{ kind: "linkedin", href: "https://www.linkedin.com/in/prajwal-a-bhandagi/" }],
  },
];
