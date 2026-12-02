import type { LegalSection } from "@/components/legal/LegalDoc";

/*
  Tablet and phone: a floating "Sections" button (shown once the table of
  contents has scrolled away) that opens the section list as a bottom sheet.
  Rendered outside PageTransition so `position: fixed` is relative to the
  viewport. Sheet entries are buttons, not links, so the global same-page link
  handler doesn't try to scroll while the page is locked behind the sheet;
  behaviors/terms/terms.ts closes the sheet, then scrolls.
*/
export default function LegalSectionsSheet({ sections }: { sections: readonly LegalSection[] }) {
  const total = String(sections.length).padStart(2, "0");
  return (
    <>
      <button type="button" id="tc-floating-toc" className="tc-floating-toc" aria-haspopup="dialog" aria-controls="tc-sheet" aria-expanded="false">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="4" y1="6" x2="20" y2="6" />
          <line x1="4" y1="12" x2="20" y2="12" />
          <line x1="4" y1="18" x2="13" y2="18" />
        </svg>
        <span>Sections</span>
        <span className="tc-floating-toc__count" aria-hidden="true">
          <span data-tc-current="">01</span>/{total}
        </span>
      </button>
      <div id="tc-sheet" className="tc-sheet" hidden>
        <div className="tc-sheet__backdrop" data-tc-close="" />
        <div className="tc-sheet__panel" role="dialog" aria-modal="true" aria-labelledby="tc-sheet-title">
          <span className="tc-sheet__handle" aria-hidden="true" />
          <div className="tc-sheet__head">
            <p id="tc-sheet-title" className="tc-sheet__title">
              On this page
              <span className="tc-toc__count">{sections.length} sections</span>
            </p>
            <button type="button" className="tc-sheet__close" data-tc-close="" aria-label="Close sections">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <ol className="tc-sheet__list" data-lenis-prevent="">
            {sections.map(([id, title], i) => (
              <li key={id}>
                <button type="button" className="tc-sheet__item" data-tc-target={id}>
                  <span className="tc-sheet__num">{String(i + 1).padStart(2, "0")}</span>
                  <span>{title}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </>
  );
}
