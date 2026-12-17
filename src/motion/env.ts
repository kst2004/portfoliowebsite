/* ============================================================================
   MOTION ENVIRONMENT
   ----------------------------------------------------------------------------
   One place that answers "how much motion is this visitor allowed?".

   Every media query is evaluated once and shared. Twenty components each
   calling matchMedia and each attaching a change listener is twenty listeners
   for three booleans that can never disagree.
   ========================================================================== */

type Query = 'reduced' | 'fine' | 'small' | 'medium';

const QUERIES: Record<Query, string> = {
  /** The visitor asked the OS for less movement. Non-negotiable. */
  reduced: '(prefers-reduced-motion: reduce)',
  /** A real pointer that can hover — mouse or trackpad, not a finger. */
  fine: '(hover: hover) and (pointer: fine)',
  small: '(max-width: 639px)',
  medium: '(max-width: 1023px)',
};

const lists = new Map<Query, MediaQueryList>();
const subscribers = new Set<() => void>();

function list(q: Query): MediaQueryList | null {
  if (typeof window === 'undefined' || !window.matchMedia) return null;

  let mql = lists.get(q);
  if (!mql) {
    mql = window.matchMedia(QUERIES[q]);
    // One listener per query for the lifetime of the document, fanning out to
    // however many components care. They are never removed because the queries
    // are process-wide facts, not component state.
    mql.addEventListener('change', notify);
    lists.set(q, mql);
  }
  return mql;
}

function notify() {
  subscribers.forEach((fn) => fn());
}

function matches(q: Query): boolean {
  return list(q)?.matches ?? false;
}

/** The visitor has Reduce Motion enabled. */
export const prefersReducedMotion = () => matches('reduced');

/** A hoverable pointer is present. Gates the cursor, magnetics, and every
 *  hover choreography — none of which a touch device can reach. */
export const hasFinePointer = () => matches('fine');

export const isSmallViewport = () => matches('small');
export const isMediumViewport = () => matches('medium');

/** The full motion budget: hover effects, magnetics, custom cursor, parallax.
 *  Everything else falls back to reveals only. */
export const allowsRichMotion = () => hasFinePointer() && !prefersReducedMotion();

/** Parallax is the first thing to go — it is pure decoration and the most
 *  likely to induce discomfort. It also costs the most on a phone GPU. */
export const allowsParallax = () => !prefersReducedMotion() && !isMediumViewport();

/** Subscribe to any capability change (OS setting toggled, window resized
 *  across a breakpoint, mouse plugged into a tablet). Returns an unsubscribe. */
export function onEnvChange(fn: () => void): () => void {
  // Touch each query so its listener is live before the first change fires.
  (Object.keys(QUERIES) as Query[]).forEach(list);
  subscribers.add(fn);
  return () => subscribers.delete(fn);
}

/** Current viewport width, SSR-safe. */
export const viewportWidth = () => (typeof window === 'undefined' ? 1440 : window.innerWidth);
