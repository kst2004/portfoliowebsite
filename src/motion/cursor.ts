/* ============================================================================
   CUSTOM CURSOR
   ----------------------------------------------------------------------------
   Understated by default: a dot, and nothing else, until there is something to
   say. The ring appears only over interactive elements, and grows into a
   labelled disc only where a label has been declared — "View ↗" on projects,
   "Explore" on imagery. Over navigation the ring stays away and the dot simply
   swells, because a disc hovering over a row of small links hides the very
   words the visitor is choosing between.

   The dot tracks at 90ms and the ring at 380ms. The gap between them opening on
   fast movement and closing on slow is the whole sense of inertia.

   States come from the DOM: `data-cursor="nav"`, `data-cursor-label="…"`, or any
   link or button. Adding an interactive surface never means editing this file.

   Never mounted on touch devices or under Reduce Motion, and the system pointer
   only disappears while this controller is alive.
   ========================================================================== */

import { animate, createAnimatable, utils } from 'animejs';
import type { AnimatableObject } from 'animejs';
import { cursor as C, duration as D, ease as E } from './config';
import { allowsRichMotion } from './env';
import { subscribePointer } from './pointerDriver';

export type CursorElements = {
  root: HTMLElement;
  ringWrap: HTMLElement;
  ring: HTMLElement;
  label: HTMLElement;
  dotWrap: HTMLElement;
  dot: HTMLElement;
};

type State = 'rest' | 'hover' | 'label' | 'press' | 'nav';

export function createCursor(els: CursorElements): () => void {
  if (!allowsRichMotion()) return () => {};

  const { root, ringWrap, ring, label, dotWrap, dot } = els;

  const ringMotion: AnimatableObject = createAnimatable(ringWrap, {
    x: { duration: C.ringDuration, ease: E.track },
    y: { duration: C.ringDuration, ease: E.track },
  });
  const dotMotion: AnimatableObject = createAnimatable(dotWrap, {
    x: { duration: C.dotDuration, ease: E.track },
    y: { duration: C.dotDuration, ease: E.track },
  });

  let state: State | null = null;
  let currentLabel = '';
  let visible = false;

  /** Every state animates the same targets, so an interrupted transition
   *  retargets instead of stacking — rapid hover in/out stays stable. */
  function apply(next: State, labelText = '') {
    if (next === state && labelText === currentLabel) return;
    state = next;
    currentLabel = labelText;

    const showRing = next === 'hover' || next === 'label' || next === 'press';
    const showLabel = next === 'label';
    if (showLabel) label.textContent = labelText;

    animate(ring, {
      width: C.size[next],
      height: C.size[next],
      opacity: showRing ? 1 : 0,
      backgroundColor: showLabel ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0)',
      borderColor: showLabel ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.6)',
      duration: D.fast,
      ease: E.out,
    });
    animate(label, {
      opacity: showLabel ? 1 : 0,
      scale: showLabel ? 1 : 0.86,
      duration: showLabel ? D.fast : D.instant,
      ease: E.out,
    });
    animate(dot, {
      scale: showLabel ? 0 : next === 'nav' ? C.navDotScale : next === 'press' ? 0.6 : 1,
      duration: D.fast,
      ease: E.out,
    });
  }

  const show = () => {
    if (visible) return;
    visible = true;
    animate(root, { opacity: 1, duration: D.fast, ease: E.out });
  };
  const hide = () => {
    if (!visible) return;
    visible = false;
    animate(root, { opacity: 0, duration: D.instant, ease: E.out });
  };

  const stopPointer = subscribePointer(({ x, y, active }) => {
    if (!active) {
      hide();
      return;
    }
    show();
    ringMotion.x(x);
    ringMotion.y(y);
    dotMotion.x(x);
    dotMotion.y(y);
  });

  // One delegated listener, so surfaces that mount later — a lightbox, an open
  // menu, a new route — are covered without registering anything.
  const resolve = (target: Element | null) => {
    const el = target?.closest?.(
      '[data-cursor], [data-cursor-label], a[href], button, [role="button"]',
    ) as HTMLElement | null;
    if (!el) return apply('rest');
    if (el.dataset.cursorLabel) return apply('label', el.dataset.cursorLabel);
    if (el.dataset.cursor === 'nav') return apply('nav');
    return apply('hover');
  };

  const onOver = (event: PointerEvent) => resolve(event.target as Element | null);
  const onDown = () => {
    if (state === 'label' || state === 'nav') return;
    apply('press');
  };
  const onUp = (event: PointerEvent) => resolve(event.target as Element | null);

  document.addEventListener('pointerover', onOver, { passive: true });
  document.addEventListener('pointerdown', onDown, { passive: true });
  document.addEventListener('pointerup', onUp, { passive: true });
  document.documentElement.classList.add('mt-cursor-active');

  apply('rest');

  return () => {
    document.removeEventListener('pointerover', onOver);
    document.removeEventListener('pointerdown', onDown);
    document.removeEventListener('pointerup', onUp);
    document.documentElement.classList.remove('mt-cursor-active');
    stopPointer();
    ringMotion.revert();
    dotMotion.revert();
    utils.remove([ring, label, dot, root]);
  };
}
