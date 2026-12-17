/* ============================================================================
   SHARED INTERSECTION OBSERVER
   ----------------------------------------------------------------------------
   Scroll-triggered reveals all run through here.

   IntersectionObserver is cheap but not free, and the page has a few dozen
   reveal targets. One observer per element means a few dozen observers, each
   with its own entry in the browser's intersection bookkeeping, all computing
   against the same root with the same margins. Observers are therefore pooled
   by their configuration: every element that reveals at 12% shares one.
   ========================================================================== */

import { threshold as T } from './config';
import { subscribeScroll } from './scrollDriver';

type RevealCallback = (el: Element) => void;

type PoolEntry = {
  observer: IntersectionObserver;
  callbacks: Map<Element, { fn: RevealCallback; once: boolean }>;
};

const pool = new Map<string, PoolEntry>();

let sweepStop: (() => void) | null = null;

/** Fire every pending reveal whose element is now above the viewport, and drop
 *  the sweep once nothing is left waiting. */
function sweep() {
  pool.forEach(({ observer, callbacks }, key) => {
    callbacks.forEach((registered, el) => {
      if (el.getBoundingClientRect().bottom >= 0) return;
      if (registered.once) {
        observer.unobserve(el);
        callbacks.delete(el);
      }
      registered.fn(el);
    });
    if (!callbacks.size) {
      observer.disconnect();
      pool.delete(key);
    }
  });

  if (!pool.size) {
    sweepStop?.();
    sweepStop = null;
  }
}

/**
 * The safety net for scroll jumps.
 *
 * IntersectionObserver reports threshold *crossings*. An element that goes from
 * below the viewport to above it in a single frame — dragging the scrollbar to
 * the bottom, pressing End, browser scroll restoration on refresh — never
 * crosses anything: its ratio is 0 before and 0 after, so no callback is
 * delivered at all and the reveal simply never runs. The section stays
 * invisible, permanently, on a page the visitor has already scrolled past.
 *
 * So a large scroll delta triggers one manual pass. The threshold is most of a
 * viewport, which ordinary scrolling never reaches at any speed, so the
 * getBoundingClientRect calls here are paid only on the jump that needs them
 * and never on the scroll path.
 */
function ensureSweep() {
  if (sweepStop) return;
  sweepStop = subscribeScroll(({ dy, viewportH }) => {
    if (Math.abs(dy) < viewportH * 0.9) return;
    sweep();
  });
}

function poolFor(amount: number, rootMargin: string): PoolEntry {
  const key = `${amount}|${rootMargin}`;
  const existing = pool.get(key);
  if (existing) return existing;

  const callbacks = new Map<Element, { fn: RevealCallback; once: boolean }>();

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        // An element can pass the viewport entirely between two observer
        // callbacks — drag the scrollbar to the bottom, press End, or follow a
        // hash link, and intersection is computed once before it and once after
        // it, never during. The section would then stay hidden forever, on a
        // page the visitor has already scrolled past.
        //
        // `bottom < 0` means it is now above the viewport, so it has been seen
        // whether or not the observer ever caught it there. Firing is right:
        // scrolling back up should find content, not a blank panel waiting for
        // an entrance nobody is going to watch.
        const passed = !entry.isIntersecting && entry.boundingClientRect.bottom < 0;
        if (!entry.isIntersecting && !passed) continue;

        const registered = callbacks.get(entry.target);
        if (!registered) continue;

        // Unregister *before* firing. A callback that triggers layout could
        // otherwise re-enter and play the same reveal twice.
        if (registered.once) {
          observer.unobserve(entry.target);
          callbacks.delete(entry.target);
        }
        registered.fn(entry.target);
      }

      if (!callbacks.size) {
        observer.disconnect();
        pool.delete(key);
      }
    },
    { threshold: amount, rootMargin },
  );

  const entry = { observer, callbacks };
  pool.set(key, entry);
  return entry;
}

/**
 * Fire `fn` once (by default) when `el` scrolls into view.
 *
 * Elements already inside the viewport at registration fire on the observer's
 * first callback, which the spec guarantees — so content above the fold does
 * not sit invisible waiting for a scroll that never comes.
 */
export function onReveal(
  el: Element | null,
  fn: RevealCallback,
  options: { amount?: number; rootMargin?: string; once?: boolean } = {},
): () => void {
  if (!el || typeof IntersectionObserver === 'undefined') {
    // No observer support: show the content rather than animate it. A reveal
    // that never fires is a section the visitor cannot read.
    if (el) fn(el);
    return () => {};
  }

  const amount = options.amount ?? T.section;
  const rootMargin = options.rootMargin ?? T.rootMargin;
  const { observer, callbacks } = poolFor(amount, rootMargin);

  callbacks.set(el, { fn, once: options.once ?? true });
  observer.observe(el);
  ensureSweep();

  return () => {
    callbacks.delete(el);
    observer.unobserve(el);
  };
}
