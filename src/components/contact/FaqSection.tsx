import JsonLd from "@/components/seo/JsonLd";
import { CONTACT_FAQS, faqPageSchema, type Faq } from "@/data/faqs";
import { absoluteUrl, ROUTES } from "@/lib/site";

/*
  One list feeds both the visible FAQ and its FAQPage structured data, so the
  two can't drift apart. Defaults are the Contact page's; service pages pass
  their own subset (src/data/services.ts) and page URL.
*/
export default function FaqSection({ faqs = CONTACT_FAQS, pageUrl = absoluteUrl(ROUTES.contact) }: { faqs?: Faq[]; pageUrl?: string }) {
  return (
    <section className="sk-c-section" aria-labelledby="sk-c-faq-heading">
      <JsonLd data={faqPageSchema(pageUrl, faqs)} />
      <div className="sk-c-head">
        <span className="sk-c-eyebrow">Good To Know</span>
        <h2 id="sk-c-faq-heading">Answers before you ask.</h2>
        <p>Four things people usually want to know before they write.</p>
      </div>
      <div className="sk-c-faq">
        {faqs.map(({ q, a }, i) => (
          <details key={q} className="sk-c-faq__item" open={i === 0}>
            <summary className="sk-c-faq__q">
              <span className="sk-c-faq__num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <span className="sk-c-faq__text">{q}</span>
              <svg className="sk-c-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </summary>
            <div className="sk-c-faq__a">{a}</div>
          </details>
        ))}
      </div>
    </section>
  );
}
