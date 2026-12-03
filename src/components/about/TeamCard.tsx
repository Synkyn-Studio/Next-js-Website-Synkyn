/*
  One member card in the team grid (static; no hover effects). Every card is
  the same: black and frameless, the cut-out portrait on black, and a faint
  whitish glow under it that the name and role sit in (about-us.css).
*/

import Image from "next/image";
import { LinkedInGlyph } from "@/components/ui/icons";
import type { TeamMember } from "@/data/team";

export default function TeamCard({ member }: { member: TeamMember }) {
  const { name, role, photo, alt, profiles } = member;
  return (
    <article
      className="chroma-card relative flex h-full min-h-0 w-full min-w-0 max-w-[400px] flex-col items-stretch overflow-visible rounded-[18px] sm:rounded-[20px] lg:max-w-none"
    >
      <div className="chroma-img-wrapper relative z-[1] box-border shrink-0 bg-transparent p-2 sm:p-[10px]">
        <div className="chroma-photo relative h-[230px] w-full overflow-hidden rounded-[10px] sm:h-[270px] max-md:h-[300px] md:h-[200px] lg:h-[180px]">
          {photo ? (
            <Image
              alt={alt}
              className="absolute inset-0 h-full w-full object-cover object-top"
              src={photo}
              fill
              sizes="(min-width: 768px) 33vw, 400px"
            />
          ) : (
            // No photo yet: the person's initials, in the frame the photo will fill.
            <div role="img" aria-label={alt} className="absolute inset-0 flex items-center justify-center" style={{ background: "#000" }}>
              <span aria-hidden="true" style={{ fontFamily: '"Inter Tight", sans-serif', fontWeight: 600, fontSize: "56px", letterSpacing: "-0.04em", color: "rgba(255,255,255,0.85)" }}>
                {name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
              </span>
            </div>
          )}
        </div>
      </div>
      <footer className="chroma-info z-[1] grid min-h-0 flex-1 grid-cols-1 content-start items-start gap-x-3 gap-y-1 p-3 text-white min-[480px]:grid-cols-[1fr_auto]">
        <h3 className="name m-0 text-base leading-5 text-white">{name}</h3>
        <span className="handle text-[14px] text-accent/60 font-medium">{role}</span>
        <div className="chroma-social">
          {profiles.map((profile) =>
            profile.kind === "imdb" ? (
              <a key={profile.href} className="chroma-social__link chroma-social__link--imdb" href={profile.href} target="_blank" rel="noopener noreferrer" aria-label={`${name} on IMDb`} title="IMDb">
                IMDb
              </a>
            ) : (
              <a key={profile.href} className="chroma-social__link" href={profile.href} target="_blank" rel="noopener noreferrer" aria-label={`${name} on LinkedIn`} title="LinkedIn">
                <LinkedInGlyph />
              </a>
            ),
          )}
        </div>
      </footer>
    </article>
  );
}
