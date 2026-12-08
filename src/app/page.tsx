import { preconnect, prefetchDNS } from "react-dom";
import FinalTalkCtaSection from "@/components/home/FinalTalkCtaSection";
import HeroSection from "@/components/home/HeroSection";
import HomeEffects from "@/components/home/HomeEffects";
import HomeLoader from "@/components/home/HomeLoader";
import ServicesSection from "@/components/home/ServicesSection";
import ResearchSponsorsSection from "@/components/home/ResearchSponsorsSection";
import Footer from "@/components/layout/Footer";
import PageStyle from "@/components/layout/PageStyle";
import PageRuntime from "@/components/runtime/PageRuntime";
import JsonLd from "@/components/seo/JsonLd";
import { STRUCTURED_DATA } from "@/data/structured-data";
import { pageMetadata, pageViewport } from "@/lib/metadata";
import { ROUTES } from "@/lib/site";
import PageTransition from "@/components/layout/PageTransition";

export const metadata = pageMetadata("home");
export const viewport = pageViewport("home");

export default function HomePage() {
  preconnect("https://ik.imagekit.io", { crossOrigin: "anonymous" });
  // Plain <img> requests (sponsor logos) use a separate, credentialed connection.
  preconnect("https://ik.imagekit.io");
  // Showreel and the AI VFX row; the hero video is our own file.
  prefetchDNS("https://player.vimeo.com");

  return (
    <>
      <PageStyle
        id="home"
        files={[
          "pages/home/loader-critical.css",
          "pages/home/home-theme.css",
          "pages/home/home.css",
          "pages/home/services.css",
          "pages/home/logo-showcase.css",
          "pages/home/cursor-dot.css",
          "pages/home/offscreen-pause.css",
          "shared/sticky-bar-mobile.css",
        ]}
      />
      {STRUCTURED_DATA.home.map((data, i) => <JsonLd key={i} data={data} />)}
      <HomeLoader />
      <PageTransition>
        <main id="main-content" tabIndex={-1}>
          <HeroSection />
          <ServicesSection />
          <ResearchSponsorsSection />
          <FinalTalkCtaSection />
          <Footer currentPath={ROUTES.home} />
        </main>
      </PageTransition>
      <HomeEffects />
      <PageRuntime profile="apple" />
    </>
  );
}
