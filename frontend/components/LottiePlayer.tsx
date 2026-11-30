"use client";

import { useEffect, useRef } from "react";
import type { AnimationItem } from "lottie-web";

interface Props {
  data: object;
  loop?: boolean;
  className?: string;
}

/** Thin wrapper around lottie-web (loaded lazily so it never runs on the server). */
export default function LottiePlayer({ data, loop = true, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let anim: AnimationItem | undefined;
    let cancelled = false;
    import("lottie-web").then(({ default: lottie }) => {
      if (cancelled || !ref.current) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      anim = lottie.loadAnimation({
        container: ref.current,
        renderer: "svg",
        loop: loop && !reduce,
        autoplay: !reduce,
        animationData: data,
      });
      if (reduce) anim.goToAndStop(anim.totalFrames - 1, true);
    });
    return () => {
      cancelled = true;
      anim?.destroy();
    };
  }, [data, loop]);

  return <div ref={ref} className={className} aria-hidden />;
}
