import { ALL_WORKS, GRID_SIZE } from "@/data/works";
import WorkCard from "./WorkCard";

const GRID = ALL_WORKS.slice(0, GRID_SIZE);
const ROW = ALL_WORKS.slice(GRID_SIZE);

export default function LibraryWorks() {
  return (
    <section className="pf-works max-[1920px]:px-5 py-14 md:py-24 lg:py-32 xl:py-40 pt-16 md:pt-24 lg:pt-28 xl:pt-32">
      <div className="mx-auto max-w-[1880px] md:px-5 xl:pb-16">
        <div className="main-container 2xl:!max-w-[1440px]">
          <h2 className="sr-only">Selected work</h2>
          <div id="bento-grid-container">
            {GRID.map((work) => (
              <WorkCard key={work.id} work={work} />
            ))}
          </div>
          {/* 16:9 videos under the grid: works after the first GRID_SIZE in data/works.ts. */}
          {ROW.length > 0 && (
            <div id="bento-row-3">
              {ROW.map((work) => (
                <WorkCard key={work.id} work={work} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
