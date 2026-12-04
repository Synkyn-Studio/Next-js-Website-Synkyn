import type { Metadata } from "next";
import type { ReactNode } from "react";
import Header from "@/components/layout/Header";
import { BackToTopButton, GtmNoScript, StickyBlurBar } from "@/components/layout/SiteChrome";
import SiteRuntime from "@/components/runtime/SiteRuntime";
import LiquidBackground from "@/components/layout/LiquidBackground";
import FlakesBackground from "@/components/layout/FlakesBackground";
import { ASSET_VERSION, DEFAULT_BODY_CLASS, GA_ID, GTM_ID, SITE_NAME, SITE_URL } from "@/lib/site";
import { VENDOR_SCRIPTS } from "@/lib/runtime/vendors";

/*
  Global stylesheets, in the order every static page linked them. They are
  served byte-for-byte from /public/assets rather than through the CSS
  pipeline: minification merges navbar.css's duplicate `.header-two` rules and
  drops its `translate: none !important` reset, which double-shifts the header.
*/
const GLOBAL_STYLESHEETS = ["/assets/main.css", "/assets/navbar.css", "/assets/footer.css", "/assets/liquid.css", "/assets/flakes.css"];

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  // ?v=2: icon files are cached for a year (next.config headers); bump to roll out a new icon.
  icons: {
    icon: [
      { url: "/images/favicon-96x96.png?v=2", sizes: "96x96", type: "image/png" },
      { url: "/images/favicon.svg?v=2", type: "image/svg+xml" },
    ],
    shortcut: "/images/favicon.ico?v=2",
    apple: [{ url: "/apple-touch-icon.png?v=2", sizes: "180x180" }],
  },
};

/*
  Runs before first paint:
  - theme: main.js applied the saved `color-theme` (default dark) at startup;
    `dark` is now rendered on <html>, a saved "light" is honoured here.
  - loader: index.html always started with html.show-loader.
  - a reload of Home (no #hash) starts at the top. The loader is the intro to
    the hero; letting the browser restore a mid-page position under it made the
    page jump while loading, ran the hero intro off-screen and revealed a page
    still catching up. Chrome reads the mode stored on the history entry, so it
    stays "manual" for Home; other pages keep the browser's own restoration.
*/
/*
  Refresh (or Back) below a page's first section: the browser would paint the
  new document at the top (hero over the static placeholder background) for a
  moment and then jump down to the old position. Instead the position is kept
  in sessionStorage on pagehide; on load the page stays behind black
  (html.sk-restore, RESTORE_CSS) until it has been scrolled back there, then
  fades in already in place. The gold background stays hidden until its shader
  is running or it has been told it is off-screen. Home always opens at the
  top with its loader, so it is left out.
*/
const RESTORE_SCRIPT = `(function(){var d=document.documentElement,p=location.pathname,k="sk-y:"+p;addEventListener("pagehide",function(){try{sessionStorage.setItem(k,String(Math.round(scrollY)))}catch(e){}});if(p==="/"||p==="/index.html"||location.hash)return;var y=0;try{var n=performance.getEntriesByType("navigation")[0];if(!n||(n.type!=="reload"&&n.type!=="back_forward"))return;y=parseInt(sessionStorage.getItem(k)||"0",10)}catch(e){return}if(!(y>innerHeight*0.6))return;try{history.scrollRestoration="manual"}catch(e){}d.classList.add("sk-restore","sk-restored");var t0=Date.now(),done=false;var reveal=function(){if(done)return;done=true;scrollTo(0,y);if(window.lenis){try{window.lenis.scrollTo(y,{immediate:true,force:true})}catch(e){}}d.classList.remove("sk-restore");var user=false,mark=function(){user=true},ev=["wheel","touchstart","keydown","pointerdown"];ev.forEach(function(e){addEventListener(e,mark,{passive:true,once:true})});var g0=Date.now(),guard=function(){if(user||Date.now()-g0>2000){ev.forEach(function(e){removeEventListener(e,mark)});return}if(Math.abs(scrollY-y)>3&&d.scrollHeight-innerHeight>=y-2){scrollTo(0,y);if(window.lenis){try{window.lenis.scrollTo(y,{immediate:true,force:true})}catch(e){}}}requestAnimationFrame(guard)};requestAnimationFrame(guard)};var tick=function(){if(done)return;if(document.body&&d.scrollHeight-innerHeight>=y-2){scrollTo(0,y);if(Math.abs(scrollY-y)<3){requestAnimationFrame(function(){requestAnimationFrame(reveal)});return}}if(Date.now()-t0>2500){reveal();return}requestAnimationFrame(tick)};requestAnimationFrame(tick);})();`;
const RESTORE_CSS = `html.sk-restore body::after{content:"";position:fixed;inset:0;z-index:2147483000;background:#000;pointer-events:none;}html.sk-restored .liquid-bg:not(.is-live):not(.is-gone){visibility:hidden}`;

const BOOT_SCRIPT = `(function(){var d=document.documentElement;try{if(localStorage.getItem('color-theme')==='light'){d.classList.remove('dark');d.classList.add('light');}}catch(e){}var p=location.pathname;if(p==='/'||p==='/index.html'){if(!location.hash){try{history.scrollRestoration='manual';var top=function(){if(!location.hash&&d.classList.contains('show-loader'))window.scrollTo(0,0);};top();addEventListener('DOMContentLoaded',top,{once:true});addEventListener('load',top,{once:true});}catch(e){}}d.classList.add('show-loader');d.classList.remove('hide-loader');setTimeout(function(){if(!window.__synkynLoader){d.classList.remove('show-loader','loader-open');d.classList.add('hide-loader');}},5000);}})();`;

/*
  Home's loader markup and CSS arrive in the page body, after the header, so a
  browser that paints mid-stream could show the navbar for a frame first. This
  cover is in <head>, so from the very first paint of Home everything except
  the loader (which sits above it) is behind black. It drops as soon as the
  loader is running (`loader-live`): from then on the loader's frosted veil
  blurs the page instead. A pseudo-element rather
  than hiding <body>: hidden iframes can hold back the hero video's autoplay.
  The 5s timeout above only fires if the loader script never ran at all.

  It is `body::before`, not `html::after`: if <body> ever becomes a stacking
  context (it used to, via the ambient crystal canvas), a cover outside body
  paints over *everything* in it — the loader included. Inside body it shares
  the loader's stacking context and sits just beneath it (9999998 < 9999999),
  above the header (99999–100005).
*/
const LOADER_COVER_CSS = `html.show-loader{background:#000}html.show-loader .liquid-bg{visibility:hidden}html.show-loader:not(.loader-open):not(.loader-live) body::before{content:"";position:fixed;inset:0;z-index:9999998;background:#000;pointer-events:all}`;

/*
  Google Tag Manager starts once the page has loaded (idle), not during first
  render. Its container currently holds no tags (only built-in URL variables),
  so this only moves ~116 KB of script off the critical path; GA4 below still
  loads as early as before, so measurement is unchanged.
*/
const GTM_SCRIPT = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var go=function(){var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);};var idle=function(){(w.requestIdleCallback||function(c){setTimeout(c,1)})(go,{timeout:2000});};if(d.readyState==='complete')idle();else w.addEventListener('load',idle,{once:true});})(window,document,'script','dataLayer','${GTM_ID}');`;

const GTAG_SCRIPT = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`;

/*
  Route cross-fade for <PageTransition> (components/layout/PageTransition.tsx):
  the old page fades out quickly, the new one fades up 12px. Only opacity and
  transform, so it is composited. The overlay lets clicks through, the
  unnamed root (header, fixed chrome) is not animated at all, and reduced
  motion turns it off.

  Arriving on Home, the loader is already up when the new page is captured
  (HomeLoader raises it in a layout effect). The incoming snapshot is drawn in
  the transition overlay, above the loader, so it would flash the hero for the
  length of the fade-in; it is not drawn at all while the loader is showing.
*/
const PAGE_TRANSITION_CSS = `::view-transition{pointer-events:none}::view-transition-group(root){animation:none}::view-transition-old(root){display:none}::view-transition-new(root){animation:none}::view-transition-old(.page-out){animation:160ms cubic-bezier(.4,0,1,1) both synkyn-page-out}::view-transition-new(.page-in){animation:320ms cubic-bezier(.16,1,.3,1) 90ms both synkyn-page-in}html.show-loader::view-transition-new(.page-in){display:none}@keyframes synkyn-page-out{to{opacity:0}}@keyframes synkyn-page-in{from{opacity:0;transform:translate3d(0,12px,0)}}@media (prefers-reduced-motion:reduce){::view-transition-group(*),::view-transition-old(*),::view-transition-new(*){animation:none!important}}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: LOADER_COVER_CSS }} />
        <style dangerouslySetInnerHTML={{ __html: RESTORE_CSS }} />
        <style dangerouslySetInnerHTML={{ __html: PAGE_TRANSITION_CSS }} />
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: RESTORE_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: GTM_SCRIPT }} />
        <script async src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} />
        <script dangerouslySetInnerHTML={{ __html: GTAG_SCRIPT }} />
        <link rel="preload" as="font" type="font/woff2" crossOrigin="" href="/fonts/inter-tight-latin-normal.woff2" />
        {/*
          Custom cursors (72 KB of inline SVG). main.css used to @import this,
          which chained a second render-blocking request behind main.css. It is
          linked directly now, ahead of main.css so the cascade order is
          unchanged, and only for mouse pointers: touch devices never show a
          cursor, so phones don't wait on it at all.
        */}
        <link rel="stylesheet" href={`/assets/cursors.css?v=${ASSET_VERSION}`} media="(hover: hover) and (pointer: fine)" />
        {GLOBAL_STYLESHEETS.map((href) => (
          <link key={href} rel="stylesheet" href={`${href}?v=${ASSET_VERSION}`} />
        ))}
        {/*
          Animation libraries, in the order the static pages loaded them.
          Deferred tags in the document (rather than scripts injected after
          hydration) let the preload scanner fetch them with the page, so
          GSAP and Lenis are ready as soon as the first behaviour runs.
        */}
        {VENDOR_SCRIPTS.map((src) => (
          <script key={src} src={src} defer data-vendor="synkyn" />
        ))}
      </head>
      <body className={DEFAULT_BODY_CLASS} suppressHydrationWarning>
        <FlakesBackground />
        <LiquidBackground />
        <a href="#main-content" className="sk-skip">Skip to content</a>
        <GtmNoScript />
        <BackToTopButton />
        <Header />
        {children}
        <StickyBlurBar />
        <SiteRuntime />
      </body>
    </html>
  );
}
