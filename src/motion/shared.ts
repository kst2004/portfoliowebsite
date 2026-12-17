/* ============================================================================
   SHARED-ELEMENT ARRIVAL
   ----------------------------------------------------------------------------
   When a project card expands into its case study, the case study must not play
   its own hero entrance on top — the image is already on screen, carried in by
   the transition. This is the handshake: the transition marks which project is
   arriving before it navigates, the case study checks it when it mounts, and the
   transition clears it once the hand-off is finished.
   ========================================================================== */

let arriving: string | null = null;

export function setSharedArrival(key: string | null) {
  arriving = key;
}

export function isSharedArrival(key: string): boolean {
  return arriving === key;
}
