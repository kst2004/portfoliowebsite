/* ============================================================================
   IMAGE REVEAL
   ----------------------------------------------------------------------------
   The house image entrance: the frame opens, and the picture inside settles
   back from a slight overscale as it does.

   Two elements, two properties, deliberately offset:

     container   clip-path inset, closed -> open
     inner       scale, 1.03 -> 1, running longer than the wipe

   The offset is the entire effect. If both finish together the image reads as
   a picture being uncovered; if the scale outlives the wipe by ~40% the image
   reads as still settling once you can see all of it, which is what gives the
   reveal weight. The overscale is small on purpose — anything past about 1.08
   stops looking like a camera settling and starts looking like a zoom.

   clip-path is animated rather than a sliding cover panel because the panel
   trick only works over a flat background, and these images sit on gradients,
   inside glass, and over other imagery. The cost is a repaint per frame on a
   one-shot animation over a handful of elements, which is affordable; a
   permanently animating clip-path would not be.
   ========================================================================== */

import { animate, utils } from 'animejs';
import { duration as D, ease as E } from './config';
import { prefersReducedMotion } from './env';

export type ImageRevealStyle = 'up' | 'down' | 'left' | 'right' | 'center' | 'split';

export type ImageRevealOptions = {
  style?: ImageRevealStyle;
  delay?: number;
  duration?: number;
  /** Starting scale of the inner element. */
  scaleFrom?: number;
  /** Corner radius to preserve through the wipe. Read from the container when
   *  omitted — without it the clip squares off rounded frames mid-animation. */
  radius?: string;
  onComplete?: () => void;
};

export type RevealController = {
  play: (extraDelay?: number) => void;
  revert: () => void;
};

/** inset(top right bottom left) at the closed state for each style. */
const CLOSED: Record<ImageRevealStyle, [number, number, number, number]> = {
  /** Opens upward from the bottom edge. The default: it moves with the reading
   *  direction of a page being scrolled down into. */
  up: [100, 0, 0, 0],
  down: [0, 0, 100, 0],
  right: [0, 100, 0, 0],
  left: [0, 0, 0, 100],
  center: [50, 50, 50, 50],
  /** Horizontal band opening vertically — for wide, letterboxed media. */
  split: [50, 0, 50, 0],
};

const OPEN: [number, number, number, number] = [0, 0, 0, 0];

const inset = (v: [number, number, number, number], radius: string) =>
  `inset(${v[0]}% ${v[1]}% ${v[2]}% ${v[3]}%${radius ? ` round ${radius}` : ''})`;

function readRadius(el: HTMLElement): string {
  const value = getComputedStyle(el).borderRadius;
  // '0px' and '' both mean "no rounding to preserve" — skipping the `round`
  // keyword keeps the clip string shorter and the interpolation cheaper.
  if (!value || value === '0px' || value === '0%') return '';
  return value;
}

/**
 * Prepare an image reveal. The frame is clipped shut immediately; `play()`
 * opens it.
 *
 * The inner element is `[data-reveal-inner]` inside the container, or its first
 * child. Keeping them separate matters: the clip must be on a box that does not
 * move, and the scale must be on a box that is not clipped by its own transform.
 */
export function prepareImageReveal(
  container: HTMLElement | null,
  options: ImageRevealOptions = {},
): RevealController {
  if (!container) return { play: () => {}, revert: () => {} };

  const inner =
    (container.querySelector('[data-reveal-inner]') as HTMLElement | null) ??
    (container.firstElementChild as HTMLElement | null);

  // ── Reduced motion ──────────────────────────────────────────────────────
  if (prefersReducedMotion()) {
    let played = false;
    utils.set(container, { opacity: 0 });
    container.dataset.motion = 'ready';
    return {
      play(extra = 0) {
        if (played) return;
        played = true;
        animate(container, {
          opacity: 1,
          duration: D.fast,
          delay: (options.delay ?? 0) + extra,
          ease: 'linear',
        });
      },
      revert() {
        utils.remove(container);
        utils.set(container, { opacity: 1 });
      },
    };
  }

  const style = options.style ?? 'up';
  const radius = options.radius ?? readRadius(container);
  const dur = options.duration ?? D.slow;
  const scaleFrom = options.scaleFrom ?? 1.03;

  utils.set(container, { clipPath: inset(CLOSED[style], radius), opacity: 0 });
  if (inner) utils.set(inner, { scale: scaleFrom });
  // The clip now holds the frame shut, so the stylesheet's opacity rule can go.
  container.dataset.motion = 'ready';

  let played = false;

  return {
    play(extra = 0) {
      if (played) return;
      played = true;
      const delay = (options.delay ?? 0) + extra;

      container.style.willChange = 'clip-path';

      animate(container, {
        // Both ends given explicitly. Left to read the starting value back from
        // the element, Anime gets the browser's *normalised* string — which
        // collapses `inset(100% 0% 0% 0% round 24px)` to `inset(100% 0% 0%
        // round 24px)` — and pairs numbers by position against the four-value
        // target. The corner radius then animates the left edge and the wipe
        // opens from the wrong side with square corners.
        clipPath: [inset(CLOSED[style], radius), inset(OPEN, radius)],
        // Opacity leads the wipe slightly, so the first sliver of image to
        // appear is already fading up rather than cutting in at full strength.
        opacity: { to: 1, duration: dur * 0.55, ease: E.out },
        duration: dur,
        delay,
        ease: E.outSoft,
        onComplete: () => {
          // Release the compositor hint and drop the clip entirely — an open
          // inset(0) still costs a clipping pass on every subsequent paint.
          container.style.willChange = '';
          container.style.clipPath = '';
          container.style.opacity = '';
          options.onComplete?.();
        },
      });

      if (inner) {
        animate(inner, {
          scale: 1,
          // Outlasting the wipe is what makes the picture look like it is still
          // settling after the frame has finished opening.
          duration: dur * 1.4,
          delay,
          ease: E.outSoft,
          onComplete: () => {
            // An identity transform still holds a compositor layer, and on a
            // glass surface it also outranks the hover rule in the stylesheet.
            inner.style.transform = '';
          },
        });
      }
    },
    revert() {
      utils.remove(container);
      container.style.clipPath = '';
      container.style.willChange = '';
      if (inner) {
        utils.remove(inner);
        utils.set(inner, { scale: 1 });
      }
    },
  };
}
