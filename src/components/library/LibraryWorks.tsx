import LibraryGrid from "./LibraryGrid";

/*
  The Library's works section: a header with filters, and the grid of every
  published work in data order, laid out in bands (see plan.ts and
  LibraryGrid.tsx). The cards keep the `bento-item` class inside
  `#bento-grid-container`, which behaviors/library/library.ts and the hero's
  "Explore our work" link use.
*/

export default function LibraryWorks() {
  return (
    <section className="pf-works max-[1920px]:px-5 py-14 md:py-24 lg:py-32 xl:py-40 pt-16 md:pt-24 lg:pt-28 xl:pt-32">
      <div className="mx-auto max-w-[1880px] md:px-5 xl:pb-16">
        <div className="main-container 2xl:!max-w-[1440px]">
          <LibraryGrid />
        </div>
      </div>
    </section>
  );
}
