'use client';

import { useRef } from 'react';
import { subscribeScroll, useIsoLayoutEffect } from '../motion';

/**
 * Page progress, as a hairline across the top.
 *
 * Driven straight from the shared scroll driver with no smoothing of its own.
 * Lenis has already smoothed the scroll position this reads, so a spring here
 * would be a second filter on an already-filtered signal — the bar would lag
 * visibly behind the page it is describing, which is the one thing a progress
 * indicator must not do.
 */
export default function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    let last = -1;

    return subscribeScroll(({ progress }) => {
      // Below a thousandth the change cannot resolve on any display, but it
      // still dirties the layer.
      if (Math.abs(progress - last) < 0.001) return;
      last = progress;
      el.style.transform = `scaleX(${progress.toFixed(4)})`;
    });
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="fixed left-0 right-0 top-0 z-[60] h-[2px] origin-left"
      style={{
        transform: 'scaleX(0)',
        background: 'linear-gradient(90deg, #FFFFFF 0%, rgba(255,255,255,0.45) 100%)',
      }}
    />
  );
}
