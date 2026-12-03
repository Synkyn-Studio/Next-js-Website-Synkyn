/*
  Liquid gold background (components/layout/LiquidBackground.tsx).

  Shown behind the first section of every page except Home, Terms and
  Privacy, which stay plain black (see PLAIN_ROUTES below).

  One full-screen quad and a fragment shader: domain-warped fractal noise
  (noise fed through noise, twice) gives slow, folding, liquid shapes; the
  value is mapped through a black → ember → orange → gold → white-gold ramp,
  biased so most of the screen stays dark and the colour runs in veins.

  Kept cheap: it renders at a fraction of screen resolution (the image is
  soft, so upscaling is invisible), at a steady 30fps, and stops while the tab
  is hidden. It keeps flowing while the page scrolls (holding the frame and
  then catching up read as a freeze and a jump). The pointer gently pushes the flow; scrolling drifts the field, so
  it moves with the page like a far-off layer. Reduced motion: one still
  frame. It never gives up on itself: a struggling GPU gets a lower render
  resolution (same look, softer), and a lost WebGL context is rebuilt. Only a
  browser with no WebGL at all shows the CSS gradient on .liquid-bg.
*/

import type { Scope } from "@/lib/runtime/scope";

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const LIQUID_FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uScroll;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = m * p;
    a *= 0.5;
  }
  return v;
}

void main() {
  float s = min(uRes.x, uRes.y);
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / s;
  vec2 mouse = (uMouse - 0.5) * uRes / s;

  // The pointer pushes the flow outward a little around it.
  vec2 d = p - mouse;
  p += d * 0.35 * exp(-dot(d, d) * 4.0);

  p *= 1.15;
  p.y -= uScroll;
  float t = uTime * 0.05;

  vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - t * 0.8));
  vec2 r = vec2(fbm(p + 3.6 * q + vec2(1.7, 9.2) + t * 1.15),
                fbm(p + 3.6 * q + vec2(8.3, 2.8) - t));
  float f = fbm(p + 3.2 * r);

  float lr = length(r);
  float lq = length(q);

  // Palette built from all three warp layers (after Inigo Quilez's warped fbm).
  vec3 col = mix(vec3(0.10, 0.015, 0.0), vec3(1.0, 0.36, 0.0), clamp(f * f * 3.4, 0.0, 1.0));  // ember -> orange
  col = mix(col, vec3(0.0), clamp(lq * 1.15 - 0.18, 0.0, 1.0));                                // folds into black
  col = mix(col, vec3(1.0, 0.78, 0.2), clamp(r.x * r.x * 2.0 - 0.08, 0.0, 1.0));             // gold
  float glow = f * f * f + 0.6 * f * f + 0.5 * f;
  col *= glow * 1.7;
  col.b *= 0.75;                                                                               // keep it warm, never olive
  col += vec3(1.0, 0.9, 0.55) * pow(clamp(f * lr * 1.3 - 0.32, 0.0, 1.0), 2.2) * 1.1;           // white-gold crests
  col.g *= mix(0.8, 1.0, smoothstep(0.25, 0.8, col.r));                                     // dim gold -> amber, not olive
  col = pow(col, vec3(1.25));                                                                  // deeper blacks

  // Fine grain against banding.
  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.018;

  gl_FragColor = vec4(max(col, 0.0), 1.0);
}
`;

/** Pages that stay plain black: Home, and the long-form legal pages. */
const PLAIN_ROUTES = ["/", "/terms", "/privacy"];

export function liquidBackground(scope: Scope) {
  const root = document.querySelector<HTMLElement>(".liquid-bg");
  const canvas = root?.querySelector<HTMLCanvasElement>(".liquid-bg-canvas");
  if (!root || !canvas) return;
  const path = location.pathname;
  if (PLAIN_ROUTES.some((r) => path === r || (r !== "/" && path.startsWith(r + "/")))) {
    root.classList.add("is-off");
    scope.add(() => root.classList.remove("is-off"));
    return;
  }
  const opts: WebGLContextAttributes = { antialias: false, alpha: false, depth: false, stencil: false, premultipliedAlpha: false, powerPreference: "low-power" };
  const gl = (canvas.getContext("webgl", opts) || canvas.getContext("experimental-webgl", opts)) as WebGLRenderingContext | null;
  if (!gl) return;

  let uRes: WebGLUniformLocation | null = null;
  let uTime: WebGLUniformLocation | null = null;
  let uMouse: WebGLUniformLocation | null = null;
  let uScroll: WebGLUniformLocation | null = null;
  /** Builds the program and quad; run again after a lost context is restored. */
  const setup = () => {
    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, LIQUID_FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    uRes = gl.getUniformLocation(prog, "uRes");
    uTime = gl.getUniformLocation(prog, "uTime");
    uMouse = gl.getUniformLocation(prog, "uMouse");
    uScroll = gl.getUniformLocation(prog, "uScroll");
    return true;
  };
  if (!setup()) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Lowered step by step if this GPU struggles (see the self-check below); never switched off.
  const QUALITY_STEPS = [1, 0.6, 0.4];
  let qualityStep = 0;
  let quality = 1;
  const resize = () => {
    // Well under CSS resolution: the image is all soft gradients, so it upscales invisibly.
    const scale = (window.innerWidth < 768 ? 0.28 : 0.4) * quality;
    const w = Math.max(2, Math.round(window.innerWidth * scale));
    const h = Math.max(2, Math.round(window.innerHeight * scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    gl.uniform2f(uRes, w, h);
    canvas.dataset.quality = String(quality);
  };

  // Pointer and scroll are eased, so the flow never jumps.
  const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
  let scroll = 0;
  let scrollTarget = 0;
  scope.on(window, "pointermove", (e: PointerEvent) => {
    mouse.tx = e.clientX / window.innerWidth;
    mouse.ty = 1 - e.clientY / window.innerHeight;
  }, { passive: true });
  const readScroll = () => {
    scrollTarget = (window.scrollY / Math.max(1, window.innerHeight)) * 0.22;
  };
  scope.on(window, "scroll", readScroll, { passive: true });
  readScroll();
  scroll = scrollTarget;

  /*
    The flow shows only behind a page's first section: a mask on the layer
    cuts it off at that section's lower edge (with a soft fade), tracked as
    the page scrolls, and rendering stops once the section is gone. The
    section is tagged data-liquid-hero so liquid.css can tune its type for the
    gold behind it.
  */
  const heroOnly = true;
  let hero: HTMLElement | null = null;
  let fadedHero: HTMLElement | null = null;
  let heroVisible = true;
  const findHero = () => {
    if (hero?.isConnected) return hero;
    const main = document.getElementById("main-content") || document.querySelector("main");
    hero = main ? (Array.from(main.children).find((c) => c instanceof HTMLElement && c.getBoundingClientRect().height > 50) as HTMLElement | undefined) ?? null : null;
    hero?.setAttribute("data-liquid-hero", "");
    return hero;
  };
  const trackHero = () => {
    const el = findHero();
    /*
      The lower edge is wherever the first section stops being visible: its
      own bottom, or the top of the next section if that slides up over it
      (Library and Print album pin their hero while the gallery scrolls over).
    */
    let bottom = el ? el.getBoundingClientRect().bottom : window.innerHeight;
    const next = el?.nextElementSibling;
    if (next instanceof HTMLElement && next.getBoundingClientRect().height > 0) {
      const nextTop = next.getBoundingClientRect().top;
      /*
        A pinned hero with a see-through section sliding over it would show
        through behind that section's content, so it fades out as the section
        rises (fully gone by the time it reaches ~40% of the screen).
      */
      if (el && nextTop < bottom - 1) {
        const o = Math.max(0, Math.min(1, (nextTop - window.innerHeight * 0.4) / (window.innerHeight * 0.45)));
        el.style.opacity = o.toFixed(3);
        el.style.visibility = o === 0 ? "hidden" : "";
        fadedHero = el;
      } else if (el && fadedHero === el) {
        el.style.opacity = "";
        el.style.visibility = "";
      }
      bottom = Math.min(bottom, nextTop);
    }
    root.style.setProperty("--liquid-cut", `${Math.round(bottom)}px`);
    const visible = bottom > 0;
    if (visible !== heroVisible) {
      heroVisible = visible;
      root.classList.toggle("is-gone", !visible);
      if (visible) play(); else stop();
    }
  };

  const start = performance.now() - 40000; // start mid-flow, not from the noise's origin
  let last = 0;
  let running = false;
  let shown = false;

  const draw = (now: number) => {
    mouse.x += (mouse.tx - mouse.x) * 0.04;
    mouse.y += (mouse.ty - mouse.y) * 0.04;
    scroll += (scrollTarget - scroll) * 0.08;
    gl.uniform1f(uTime, (now - start) / 1000);
    gl.uniform2f(uMouse, mouse.x, mouse.y);
    gl.uniform1f(uScroll, scroll);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!shown) { shown = true; root.classList.add("is-live"); }
  };
  /*
    Self-check, once the page has loaded and settled (load-time script work
    slows every frame and says nothing about the GPU): if frames arrive well
    below the display rate for ~2s, step the shader's resolution down (60%,
    then 40%) and measure again. The flow itself is never switched off.
  */
  let probeStart = 0, probeFrames = 0, probing = false;
  const startProbe = () => { probeStart = 0; probeFrames = 0; probing = true; };
  if (document.readyState === "complete") scope.timeout(startProbe, 1500);
  else scope.on(window, "load", () => scope.timeout(startProbe, 1500), { once: true });
  const frame = (now: number) => {
    if (!running) return;
    if (probing && !document.hidden) {
      if (!probeStart) probeStart = now;
      probeFrames++;
      if (now - probeStart > 2000) {
        probing = false;
        if (probeFrames / ((now - probeStart) / 1000) < 28) {
          // Softer, never off: step the render resolution down and measure again.
          if (qualityStep < QUALITY_STEPS.length - 1) { quality = QUALITY_STEPS[++qualityStep]; resize(); startProbe(); }
        }
      }
    }
    // A steady 30fps: every 2nd frame at 60Hz, every 4th at 120Hz (a 40ms gate gave an uneven ~20fps).
    if (now - last >= 29) { last = now; draw(now); }
    scope.raf(frame);
  };
  function play() {
    if (running || reduceMotion || document.hidden || !heroVisible) return;
    running = true;
    scope.raf(frame);
  }
  function stop() { running = false; }

  resize();
  scope.on(window, "resize", () => { resize(); if (reduceMotion) draw(performance.now()); }, { passive: true });
  scope.on(document, "visibilitychange", () => (document.hidden ? stop() : play()));
  // A lost context (GPU reset, sleep, driver update) is rebuilt and the flow carries on.
  scope.on(canvas, "webglcontextlost", (e: Event) => { e.preventDefault(); stop(); });
  scope.on(canvas, "webglcontextrestored", () => {
    if (!setup()) return;
    canvas.width = 0; // force resize() to set the viewport again
    resize();
    draw(performance.now());
    play();
  });
  scope.add(() => {
    stop();
    root.classList.remove("is-live", "is-hero", "is-gone");
    root.style.removeProperty("--liquid-cut");
    hero?.removeAttribute("data-liquid-hero");
    if (fadedHero) { fadedHero.style.opacity = ""; fadedHero.style.visibility = ""; }
  });

  if (heroOnly) {
    root.classList.add("is-hero");
    let queued = false;
    const onScroll = () => {
      if (queued) return;
      queued = true;
      scope.raf(() => { queued = false; trackHero(); });
    };
    scope.on(window, "scroll", onScroll, { passive: true });
    scope.on(window, "resize", onScroll, { passive: true });
    // Page content (and its height) can settle after mount.
    scope.timeout(trackHero, 300);
    scope.timeout(trackHero, 1200);
    trackHero();
  }

  draw(performance.now());
  play();
}
