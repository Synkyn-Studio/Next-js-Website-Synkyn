"use client";
import { heroBackgroundVideo, heroInView, heroServiceRotator, showreelModal } from "@/behaviors/home/hero";
import { heroIntro } from "@/behaviors/home/hero-intro";
import { pauseOffscreenDecor, servicesReel } from "@/behaviors/home/sections";
import { useBehavior, useImmediateBehavior } from "@/lib/runtime/use-behavior";

export default function HomeEffects() {
  useImmediateBehavior("services-reel", servicesReel);
  useImmediateBehavior("offscreen-decor", pauseOffscreenDecor);
  useBehavior("showreel-modal", showreelModal);
  useBehavior("hero-intro", heroIntro);
  useBehavior("hero-service-rotator", heroServiceRotator);
  useBehavior("hero-in-view", heroInView);
  useBehavior("hero-background-video", heroBackgroundVideo);
  return null;
}
