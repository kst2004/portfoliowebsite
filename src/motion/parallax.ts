/* ============================================================================
   SCROLL PARALLAX
   ----------------------------------------------------------------------------
   Depth, not movement.

   The numbers in `config.parallax` look absurdly small next to most parallax
   implementations, and that is the point. The effect works because the visitor
   never consciously sees it: layers that disagree slightly about how far they
   have travelled read as *distance between them*. The moment the disagreement
   becomes large enough to notice, the page stops feeling deep and starts
   feeling loose — elements sliding around inside a layout that no longer holds
   them.

   Everything expensive happens off the scroll path. Element geometry is cached
   on the driver's measure pass, so a scroll frame is arithmetic plus one style
   write per element and never touches layout. Elements outside the viewport are
   skipped entirely rather than being written with values nobody can see.
   ========================================================================== */

import { parallax as P } from './config';
import { allowsParallax } from './env';
import { subscribeMeasure, subscribeScroll } from './scrollDriver';

export type ParallaxOptions = {
  /** px of drift per px of scroll. See `config.parallax` for the house layers. */
  speed?: number;
  axis?: 'y' | 'x';
  /** Hard cap on drift, so a long page cannot walk an element out of its slot. */
  max?: number;
};

/**
 * Drift `el` against the scroll. Returns a cleanup.
 *
 * The target should be a wrapper that owns nothing else — this writes
 * `transform` directly every frame, which is the cheapest possible path but
 * means any other writer on the same element loses.
 */
export function attachParallax(el: HTMLElement | null, options: ParallaxOptions = {}): () => void {
  if (!el || !allowsParallax()) return () => {};

  const speed = options.speed ?? P.mid;
  const axis = options.axis ?? 'y';
  const max = options.max ?? P.maxOffset;

  /** Document-space centre of the element, and its half-height plus a margin —
   *  together they answer "is this on screen?" without a layout read. */
  let centre = 0;
  let reach = 0;
  let last = NaN;

  const measure = () => {
    const rect = el.getBoundingClientRect();
    centre = rect.top + window.scrollY + rect.height / 2;
    reach = rect.height / 2 + max;
  };

  const unsubscribeMeasure = subscribeMeasure(measure);

  const unsubscribeScroll = subscribeScroll(({ y, viewportH }) => {
    const viewportCentre = y + viewportH / 2;
    const distance = viewportCentre - centre;

    // Off screen: leave the element wherever it was. Writing a transform to
    // something nobody can see is a composite the page pays for and never sees.
    if (Math.abs(distance) > viewportH / 2 + reach) return;

    const offset = Math.max(-max, Math.min(max, distance * speed));

    // Sub-pixel changes are invisible but still dirty the element. Skipping
    // them keeps a slow scroll from repainting the layer every single frame.
    if (Math.abs(offset - last) < 0.05) return;
    last = offset;

    el.style.transform =
      axis === 'y' ? `translate3d(0, ${offset.toFixed(2)}px, 0)` : `translate3d(${offset.toFixed(2)}px, 0, 0)`;
  });

  return () => {
    unsubscribeScroll();
    unsubscribeMeasure();
    el.style.transform = '';
  };
}
