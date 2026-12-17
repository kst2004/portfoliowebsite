/* ============================================================================
   SCROLL DRIVER
   ----------------------------------------------------------------------------
   One scroll listener, one rAF, one layout measurement pass — shared by every
   scroll-linked effect on the site (progress bar, parallax, the pinned works
   track, the back-to-top button, the navbar's lifted state).

   Why this exists:

   The obvious implementation gives each effect its own `scroll` listener. Five
   effects then means five listeners, each firing at the scroll event rate, each
   independently calling getBoundingClientRect — and every one of those calls
   forces the browser to flush pending layout. On a page with `backdrop-filter`
   panes that is the difference between a smooth scroll and a visibly stuttering
   one.

   Here, the scroll event does nothing but request a frame. Inside that frame
   the position is read **once** and handed to every subscriber, which do pure
   arithmetic against geometry cached from the last layout pass. The result is
   at most one layout read per frame no matter how many effects are running, and
   exactly zero work when the page is still.
   ========================================================================== */

export type ScrollState = {
  /** Document scroll position in px. */
  y: number;
  /** Delta since the previous frame — sign gives direction. */
  dy: number;
  /** Viewport height, from the cached measurement. */
  viewportH: number;
  /** Scrollable distance, from the cached measurement. */
  maxY: number;
  /** 0-1 through the document. */
  progress: number;
};

type Subscriber = (state: ScrollState) => void;
type Measurer = () => void;

const subscribers = new Set<Subscriber>();
const measurers = new Set<Measurer>();

const state: ScrollState = { y: 0, dy: 0, viewportH: 0, maxY: 0, progress: 0 };

let started = false;
let frame: number | null = null;
let measureFrame: number | null = null;
let resizeObserver: ResizeObserver | null = null;

/** Re-read the geometry every subscriber caches against.
 *
 *  Deliberately separate from the per-frame tick: viewport and document size
 *  change on resize and when content settles, not on scroll. Anything that
 *  needs an element's position registers a measurer and caches the result. */
function measure() {
  measureFrame = null;
  state.viewportH = window.innerHeight;
  state.maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  measurers.forEach((fn) => fn());
  // Push a frame so everything repaints against the new geometry rather than
  // waiting for the visitor to scroll before correcting itself.
  tick();
}

function scheduleMeasure() {
  if (measureFrame !== null) return;
  measureFrame = requestAnimationFrame(measure);
}

function tick() {
  frame = null;
  const y = window.scrollY;
  state.dy = y - state.y;
  state.y = y;
  state.progress = state.maxY > 0 ? Math.min(1, Math.max(0, y / state.maxY)) : 0;
  subscribers.forEach((fn) => fn(state));
}

function onScroll() {
  if (frame !== null) return;
  frame = requestAnimationFrame(tick);
}

function start() {
  if (started || typeof window === 'undefined') return;
  started = true;

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', scheduleMeasure, { passive: true });
  // Orientation change reports the *old* viewport in the resize that follows it
  // on some mobile browsers, so re-measure after the next paint too.
  window.addEventListener('orientationchange', scheduleMeasure, { passive: true });

  // Document height moves on its own as images decode and fonts swap. Watching
  // the root element catches that without polling.
  if ('ResizeObserver' in window) {
    resizeObserver = new ResizeObserver(scheduleMeasure);
    resizeObserver.observe(document.documentElement);
  }

  measure();
}

function stop() {
  if (!started) return;
  started = false;
  window.removeEventListener('scroll', onScroll);
  window.removeEventListener('resize', scheduleMeasure);
  window.removeEventListener('orientationchange', scheduleMeasure);
  resizeObserver?.disconnect();
  resizeObserver = null;
  if (frame !== null) cancelAnimationFrame(frame);
  if (measureFrame !== null) cancelAnimationFrame(measureFrame);
  frame = null;
  measureFrame = null;
}

/** Run `fn` on every scroll frame. Returns an unsubscribe.
 *
 *  The listener set is what keeps the driver alive: the last unsubscribe tears
 *  the whole thing down, so a route with no scroll effects costs nothing. */
export function subscribeScroll(fn: Subscriber): () => void {
  start();
  subscribers.add(fn);
  // Hand the new subscriber the current position immediately — otherwise an
  // element mounting mid-page renders at its scroll-zero state until the
  // visitor happens to scroll.
  fn(state);

  return () => {
    subscribers.delete(fn);
    if (!subscribers.size && !measurers.size) stop();
  };
}

/** Run `fn` whenever layout geometry changes. Use it to cache element offsets
 *  so the per-frame subscriber never touches the DOM. */
export function subscribeMeasure(fn: Measurer): () => void {
  start();
  measurers.add(fn);
  fn();

  return () => {
    measurers.delete(fn);
    if (!subscribers.size && !measurers.size) stop();
  };
}

/** Force a geometry pass — for after a layout-changing interaction (a menu
 *  opening, a section switching between grid and pinned modes). */
export const remeasure = scheduleMeasure;

export const getScrollState = (): Readonly<ScrollState> => state;
