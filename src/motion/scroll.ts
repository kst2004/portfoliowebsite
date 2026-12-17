/* ============================================================================
   PROGRAMMATIC SCROLLING
   ----------------------------------------------------------------------------
   Every "take me to…" on the site — the works ticks, arrow keys, drag release,
   the gallery settling onto a project, back to top — goes through here.

   With Lenis running, calling window.scrollTo directly starts a native smooth
   scroll that Lenis does not know about; the two then fight over the position
   for the length of the animation and the page shudders. So when Lenis is
   present it does the scrolling, and only without it (touch devices, where it is
   never started) does the native API take over.
   ========================================================================== */

import type Lenis from 'lenis';
import { prefersReducedMotion } from './env';

let lenis: Lenis | null = null;

/** Called by SmoothScroll when it creates and destroys its instance. */
export function registerLenis(instance: Lenis | null) {
  lenis = instance;
}

/** The position scrolling is heading toward — during a Lenis animation this is
 *  where the page will be, not where it is, which is the value to add a drag or
 *  a wheel delta to. */
export function scrollTarget(): number {
  return lenis ? lenis.targetScroll : window.scrollY;
}

export function scrollToY(
  y: number,
  options: { immediate?: boolean; duration?: number } = {},
) {
  const top = Math.max(0, y);
  const immediate = options.immediate || prefersReducedMotion();

  if (lenis) {
    lenis.scrollTo(top, { immediate, duration: options.duration, force: true });
    return;
  }
  window.scrollTo({ top, behavior: immediate ? 'auto' : 'smooth' });
}
