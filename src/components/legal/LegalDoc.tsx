import type { ReactNode } from "react";

/*
  Shared layout of the Terms and Privacy documents (styles: pages/terms/terms.css,
  behaviour: behaviors/terms/terms.ts). One table of contents, laid out per
  device:
  - desktop (>= 1100px): a sticky sidebar beside the text, with reading progress;
  - tablet (681-1099px): an open two-column card above the text;
  - phone (<= 680px): a collapsed card above the text.
  On tablet and phone the floating "Sections" button (LegalSectionsSheet)
  opens the same list as a bottom sheet from anywhere on the page.
*/

export type LegalSection = readonly [id: string, title: string];

export default function LegalDoc({ sections, children }: { sections: readonly LegalSection[]; children: ReactNode }) {
  return (
    <section className="tc-doc">
      <div className="tc-doc__wrap main-container">
        <div className="tc-side">
          <details className="tc-toc" open>
            <summary className="tc-toc__title">
              <span className="tc-toc__title-wrap">
                <svg className="tc-toc__title-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="4" y1="6" x2="20" y2="6" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="18" x2="13" y2="18" />
                </svg>
                <span>On this page</span>
                <span className="tc-toc__count">{sections.length} sections</span>
              </span>
              <span className="tc-toc__chevron-pill" aria-hidden="true">
                <svg className="tc-toc__chevron" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M5 8l5 5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </summary>
            <nav aria-label="Table of contents">
              <ol className="tc-toc__list" data-lenis-prevent="">
                {sections.map(([id, title]) => (
                  <li key={id}>
                    <a href={`#${id}`}>{title}</a>
                  </li>
                ))}
              </ol>
            </nav>
            {/* Desktop sidebar only: how far through the document the reader is. */}
            <div className="tc-progress" aria-hidden="true">
              <span className="tc-progress__bar" />
            </div>
          </details>
        </div>
        <div className="tc-body">{children}</div>
      </div>
    </section>
  );
}
