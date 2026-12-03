/*
  Gold triangle flakes behind the site (components/layout/FlakesBackground.tsx).

  Every flake drifts the same way (up and to the right) and turns the same
  way; size sets depth, so larger flakes are nearer, faster and brighter. The
  layer sits below the liquid-gold first sections, so it only shows where the
  page is plain black.

  Cheap by design: a capped count, paused while the tab is hidden, and one
  still frame under prefers-reduced-motion. Motion is time-based, so a late
  frame never makes the drift stutter or slow down.
*/

import { isLiteDevice } from "@/lib/runtime/device";
import type { Scope } from "@/lib/runtime/scope";

type Flake = { x: number; y: number; s: number; v: number; a: number; rot: number; vr: number };

const ANGLE = -0.6; // radians: up and to the right
const DX = Math.cos(ANGLE);
const DY = Math.sin(ANGLE);
const COLOR = "#f2d400";

export function flakesBackground(scope: Scope) {
  const root = document.querySelector<HTMLElement>(".flakes-bg");
  const canvas = root?.querySelector<HTMLCanvasElement>("canvas");
  const ctx = canvas?.getContext("2d");
  if (!root || !canvas || !ctx) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lite = isLiteDevice(); // weaker device: half the flakes, ~20fps
  // 1x: the flakes are tiny and soft-edged, so extra density buys nothing but fill cost.
  const dpr = 1;
  let W = 0;
  let H = 0;
  let flakes: Flake[] = [];

  const make = () => {
    const count = Math.round(Math.min(46, (window.innerWidth * window.innerHeight) / 30000) * (lite ? 0.5 : 1));
    flakes = Array.from({ length: count }, () => {
      const depth = Math.random(); // 0 far .. 1 near
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        s: (1.4 + depth * 3.6) * dpr,
        v: (0.6 + depth * 1.7) * dpr,
        a: 0.12 + depth * 0.4,
        rot: Math.random() * Math.PI * 2,
        vr: 0.008 + depth * 0.018, // the same turning direction for every flake
      };
    });
  };
  const resize = () => {
    W = Math.round(window.innerWidth * dpr);
    H = Math.round(window.innerHeight * dpr);
    canvas.width = W;
    canvas.height = H;
    make();
  };

  // step: how far to move, in 30fps frames (1 = 33ms, the pace the speeds were tuned at).
  const draw = (step: number) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = COLOR;
    for (const f of flakes) {
      if (step) {
        f.x += DX * f.v * step;
        f.y += DY * f.v * step;
        f.rot += f.vr * step;
        // Wrap round to the opposite edge, so the flow never thins out.
        if (f.x > W + 12) f.x = -12;
        if (f.y < -12) f.y = H + 12;
      }
      const c = Math.cos(f.rot), sn = Math.sin(f.rot);
      ctx.setTransform(c, sn, -sn, c, f.x, f.y);
      ctx.globalAlpha = f.a;
      ctx.beginPath();
      ctx.moveTo(0, -f.s);
      ctx.lineTo(f.s * 0.9, f.s * 0.6);
      ctx.lineTo(-f.s * 0.9, f.s * 0.6);
      ctx.closePath();
      ctx.fill();
    }
  };

  let running = false;
  let last = 0;
  // Up to 60fps (30 on lite devices); a long gap (tab switch, jank) is clamped so flakes never leap.
  const gap = lite ? 31 : 15;
  const frame = (now: number) => {
    if (!running) return;
    if (!last) last = now;
    if (now - last >= gap) { draw(Math.min(now - last, 100) / (1000 / 30)); last = now; }
    scope.raf(frame);
  };
  const play = () => {
    if (running || reduceMotion || document.hidden) return;
    running = true;
    last = 0;
    scope.raf(frame);
  };
  const stop = () => { running = false; };

  resize();
  draw(0);
  root.classList.add("is-live");
  let rt: number | null = null;
  scope.on(window, "resize", () => {
    scope.clearTimeout(rt);
    rt = scope.timeout(() => { resize(); draw(0); }, 200);
  }, { passive: true });
  scope.on(document, "visibilitychange", () => (document.hidden ? stop() : play()));
  scope.add(() => { stop(); root.classList.remove("is-live"); });
  play();
}
