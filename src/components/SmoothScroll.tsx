'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { prefersReducedMotion, registerLenis } from '../motion';

export default function SmoothScroll() {
  useEffect(() => {
    // Touch devices already have native inertia scrolling, and Lenis layered on
    // top of it fights the finger. Reduce Motion gets the browser's own scroll
    // too — eased scrolling is itself a motion effect.
    if (window.matchMedia('(hover: none) and (pointer: coarse)').matches) return;
    if (prefersReducedMotion()) return;

    const lenis = new Lenis({
      smoothWheel: true,
      lerp: 0.1,
      duration: 1.2,
      // In-page links (#works, #about…) are scrolled by Lenis itself. Left to
      // the browser, the native jump is overridden by Lenis's own position
      // and the page springs back to where it was.
      anchors: true,
    });
    // Programmatic scrolling (works navigation, drag release, back to top) goes
    // through this instance so it never races Lenis — see motion/scroll.
    registerLenis(lenis);

    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(frame);
      registerLenis(null);
      lenis.destroy();
    };
  }, []);

  return null;
}
