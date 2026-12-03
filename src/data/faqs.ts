/*
  The Contact page FAQs, in one place so the service pages can reuse the ones
  that genuinely apply to them (see `faqs` in src/data/services.ts) without the
  wording drifting apart.
*/

export type FaqKey = "noForm" | "projects" | "reply" | "outsideIndia";

export interface Faq {
  q: string;
  a: string;
}

export const FAQS: Record<FaqKey, Faq> = {
  noForm: {
    q: "Why is there no contact form?",
    a: "We prefer a direct email. It lets you describe the project in your own words and attach references, scripts or boards, and the reply comes from a person on the team and not from an automated system.",
  },
  projects: {
    q: "What kind of projects do you take on?",
    a: "Film and advertising work made with generative tools. That covers sequences, set extensions and trailers for feature films; brand films and commercials, with their platform cutdowns; campaign imagery such as key art, posters, catalogues and motion posters; storyboards and animatics before a shoot; and visual effects for live-action footage. If you are unsure whether your project fits, describe it and we will tell you.",
  },
  reply: {
    q: "How quickly will I hear back?",
    a: "Usually within one business day. Our office hours are Monday to Friday, 9:00 AM to 6:00 PM IST. Include your deadline in the email and we will prioritise accordingly.",
  },
  outsideIndia: {
    q: "Do you work with clients outside India?",
    a: "Yes. We are based in Bengaluru and work remotely with brands, agencies and filmmakers elsewhere. Briefs, reviews and delivery are all handled online, so where a client is based does not change how a project runs.",
  },
};

/** The Contact page shows every FAQ, in this order. */
export const CONTACT_FAQS: Faq[] = [FAQS.noForm, FAQS.projects, FAQS.reply, FAQS.outsideIndia];

/** schema.org FAQPage for a list of FAQs shown on the page at `pageUrl`. */
export const faqPageSchema = (pageUrl: string, faqs: Faq[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${pageUrl}#faq`,
  mainEntity: faqs.map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
});
