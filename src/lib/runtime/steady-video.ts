/*
  Plays a <video> only when it can run without stopping.

  Browsers start on very little data, so on a slow connection a loop plays for a
  second, stops, plays again, over and over. Here it is held on its current frame
  (the poster, at first) until, at the speed it is arriving, the rest will be there
  before it is needed. If the connection then drops, it waits once, not many times.
*/

import type { Scope } from "@/lib/runtime/scope";

export interface SteadyVideo {
  play(): void;
  pause(): void;
  /** True once the whole file has arrived (or the browser has stopped loading it). */
  loaded(): boolean;
}

export function steadyVideo(scope: Scope, video: HTMLVideoElement): SteadyVideo {
  let wanted = false;
  let holding = true;
  let timer: number | null = null;
  // Start of the current measurement: when, and how much there was.
  let from = 0;
  let had = 0;
  let seen = -1;
  let seenAt = 0;

  /** End of the loaded stretch the playhead is in. */
  const end = () => {
    const { buffered, currentTime } = video;
    for (let i = 0; i < buffered.length; i += 1) {
      if (buffered.start(i) <= currentTime + 0.2 && buffered.end(i) >= currentTime) return buffered.end(i);
    }
    return currentTime;
  };
  const complete = () => video.duration > 0 && end() >= video.duration - 0.3;
  // Safari can stop loading (or reporting it) early: playable and not moving for 1.2s is as ready as it gets.
  const idle = () => {
    const now = performance.now();
    if (end() !== seen) { seen = end(); seenAt = now; }
    return video.readyState >= 3 && now - seenAt > 1200;
  };
  const willLast = () => {
    const to = end();
    if (!(video.duration > 0) || to <= video.currentTime) return false;
    const now = performance.now();
    if (!from) { from = now - 100; had = video.currentTime; }
    const ahead = to - video.currentTime;
    const perSecond = (to - had) / ((now - from) / 1000);
    // 1.3: a margin for a connection that slows down.
    return ahead >= 2 && ((video.duration - to) / perSecond) * 1.3 <= video.duration - video.currentTime;
  };

  const stop = () => { scope.clearInterval(timer); timer = null; };
  const check = () => {
    if (!wanted) { stop(); return; }
    if (complete() || willLast() || idle()) {
      holding = false;
      stop();
      video.play().catch(() => undefined);
    } else if (!video.paused && video.readyState >= 2) video.pause();
  };
  const hold = () => {
    holding = true;
    from = 0;
    seen = -1;
    if (timer === null) timer = scope.interval(check, 120);
    check();
  };

  scope.on(video, "waiting", () => {
    if (wanted && !holding && !complete() && end() - video.currentTime < 0.5) hold();
  });

  return {
    play() {
      wanted = true;
      if (!holding || complete()) { holding = false; video.play().catch(() => undefined); return; }
      // Started, then paused by check(): iPhones load nothing until play() has been called.
      video.play().catch(() => undefined);
      hold();
    },
    pause() {
      wanted = false;
      stop();
      video.pause();
    },
    loaded: () => complete() || idle(),
  };
}
