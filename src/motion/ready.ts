/* ============================================================================
   INTRO GATE
   ----------------------------------------------------------------------------
   One signal: "the load sequence is finished, the page may start performing."

   The hero must not begin its entrance underneath a loader that is still
   covering it — the visitor would arrive to find the animation already over.
   Scroll reveals have the same problem in reverse: they should be armed
   immediately so nothing above the fold sits blank, but they must not fire
   while the loader is up.

   Kept outside React because both sides of the gate are outside React's
   ownership: the loader resolves it from a timeline callback, and consumers
   include plain DOM controllers as well as components.
   ========================================================================== */

let complete = false;
const waiters = new Set<() => void>();

export const isIntroComplete = () => complete;

/** Called by the loader as its exit begins — not when it ends, so the hero's
 *  first frames play *through* the last of the wipe rather than after it. That
 *  overlap is what stops the sequence reading as two separate animations. */
export function markIntroComplete() {
  if (complete) return;
  complete = true;
  waiters.forEach((fn) => fn());
  waiters.clear();
}

/** Run `fn` once the intro is done, or immediately if it already is. */
export function onIntroComplete(fn: () => void): () => void {
  if (complete) {
    fn();
    return () => {};
  }
  waiters.add(fn);
  return () => {
    waiters.delete(fn);
  };
}
