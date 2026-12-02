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
    a: "Forms add friction and delay. A direct email opens a real conversation instantly - pre-filled and ready - so nothing gets lost in a queue.",
  },
  projects: {
    q: "What kind of projects do you take on?",
    a: "Brand films, ad campaigns, generative image and video, key art, motion posters and more - cinematic, AI-first creative directed with a filmmaker's eye.",
  },
  reply: {
    q: "How quickly will I hear back?",
    a: "We usually reply within one business day. Include your timeline in the email and we'll prioritise accordingly.",
  },
  outsideIndia: {
    q: "Do you work with clients outside India?",
    a: "Yes. We're based in Bengaluru and collaborate with brands and filmmakers remotely, from here to everywhere.",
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
