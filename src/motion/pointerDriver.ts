/* ============================================================================
   POINTER DRIVER
   ----------------------------------------------------------------------------
   The scroll driver's counterpart: one `pointermove` listener for the whole
   page, rAF-batched, shared by the custom cursor, every magnetic control, and
   the hero's pointer parallax.

   Pointermove fires at the display's input rate — on a 120Hz trackpad that is
   twice per frame. Handling it directly means doing the same work twice for a
   single painted frame. Everything here is coalesced into one frame callback
   instead, and touch/pen events are dropped at the door: none of the effects
   this drives are reachable without a hovering pointer, and a finger dragging
   through a scroll would otherwise wake all of them.
   ========================================================================== */

export type PointerState = { x: number; y: number; /** false until the pointer has actually moved */ active: boolean };

type Subscriber = (state: PointerState) => void;

const subscribers = new Set<Subscriber>();
const state: PointerState = { x: 0, y: 0, active: false };

let started = false;
let frame: number | null = null;

function tick() {
  frame = null;
  subscribers.forEach((fn) => fn(state));
}

function onPointerMove(event: PointerEvent) {
  if (event.pointerType !== 'mouse') return;
  state.x = event.clientX;
  state.y = event.clientY;
  state.active = true;
  if (frame === null) frame = requestAnimationFrame(tick);
}

/** The pointer leaving the document is a real state, not an absence of events —
 *  a magnetic button whose cursor left through the window edge would otherwise
 *  stay pulled toward a pointer that is no longer there. */
function onPointerOut(event: PointerEvent) {
  if (event.relatedTarget) return;
  state.active = false;
  if (frame === null) frame = requestAnimationFrame(tick);
}

function start() {
  if (started || typeof window === 'undefined') return;
  started = true;
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerout', onPointerOut, { passive: true });
}

function stop() {
  if (!started) return;
  started = false;
  window.removeEventListener('pointermove', onPointerMove);
  window.removeEventListener('pointerout', onPointerOut);
  if (frame !== null) cancelAnimationFrame(frame);
  frame = null;
}

export function subscribePointer(fn: Subscriber): () => void {
  start();
  subscribers.add(fn);
  return () => {
    subscribers.delete(fn);
    if (!subscribers.size) stop();
  };
}

export const getPointerState = (): Readonly<PointerState> => state;
