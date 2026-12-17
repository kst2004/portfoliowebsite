'use client';

import { useEffect, type ReactNode } from 'react';
import { markIntroComplete, prefersReducedMotion } from '../motion';

/**
 * Owns the one piece of global motion state: whether the load sequence has
 * finished and the page is allowed to start performing.
 *
 * The loader normally resolves that gate itself. This is the backstop for every
 * path where the loader never appears — a repeat visit inside the same session,
 * Reduce Motion, a browser that fails to run the loader at all. Without it the
 * gate would stay closed and every reveal on the site would wait forever for a
 * loader that was never mounted.
 *
 * Deliberately renders no wrapper element. A provider that adds a div to the
 * tree changes stacking and layout for everything beneath it, and this one has
 * nothing to contribute visually.
 */
export default function MotionProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (prefersReducedMotion()) {
      markIntroComplete();
      return;
    }

    // A frame's grace so the loader — mounted as a sibling — can claim the gate
    // first. If it has not by the next frame, it is not going to.
    const frame = requestAnimationFrame(() => {
      if (!document.querySelector('[data-preloader]')) markIntroComplete();
    });

    return () => cancelAnimationFrame(frame);
  }, []);

  return <>{children}</>;
}
