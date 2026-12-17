'use client';

import { useRef } from 'react';
import { animate, utils } from 'animejs';
import {
  duration as D,
  ease as E,
  scrollToY,
  subscribeScroll,
  useIsoLayoutEffect,
} from '../motion';

/** Scroll depth, in px, past which the control is worth offering. */
const APPEAR_AT = 650;

/**
 * Return to the top.
 *
 * Kept mounted at all times and animated in and out, rather than added to and
 * removed from the tree. Mounting on scroll would mean the entrance animation
 * races the element's first paint, and every crossing of the threshold would
 * cost a React render on the scroll path — the worst possible place to put one.
 *
 * `visible` is a ref, not state, for the same reason: the threshold is crossed
 * often, and none of what happens at the crossing needs React to know.
 */
export default function BackToTop() {
  const ref = useRef<HTMLButtonElement>(null);
  const visible = useRef(false);

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    utils.set(el, { opacity: 0, y: 14, scale: 0.9 });

    return subscribeScroll(({ y }) => {
      const next = y > APPEAR_AT;
      if (next === visible.current) return;
      visible.current = next;

      el.setAttribute('aria-hidden', next ? 'false' : 'true');
      el.tabIndex = next ? 0 : -1;

      // Retargeting the same three properties rather than starting a competing
      // timeline, so scrolling back and forth across the threshold cannot stack
      // animations on top of each other.
      animate(el, {
        opacity: next ? 1 : 0,
        y: next ? 0 : 14,
        scale: next ? 1 : 0.9,
        duration: next ? D.fast : D.instant,
        ease: E.out,
      });
    });
  }, []);

  // Through the shared scroller: a native smooth scroll started while Lenis is
  // running is fought by Lenis and lands somewhere in between.
  const toTop = () => scrollToY(0, { duration: 1.2 });

  return (
    <button
      ref={ref}
      onClick={toTop}
      aria-hidden="true"
      tabIndex={-1}
      data-cursor="link"
      className="group fixed bottom-6 right-5 z-50 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/[0.07] text-white/70 backdrop-blur-md transition-colors duration-300 hover:border-white/50 hover:bg-white/[0.14] hover:text-white sm:right-8"
      aria-label="Back to top"
      style={{ opacity: 0 }}
    >
      <svg
        aria-hidden="true"
        className="mt-arrow mt-arrow--up"
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
