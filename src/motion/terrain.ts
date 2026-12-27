/* ============================================================================
   TERRAIN
   ----------------------------------------------------------------------------
   How the contour background should look right now. The loader and the page
   share one background, so the loader never covers it or hands over to it: it
   writes these numbers while the logo plays, and ContourField reads them each
   frame. At rest, and on any visit without the loader, they are the page's own.
   ========================================================================== */

export const terrain = {
  /** How far the lines have spread from the centre of the screen, 0-1. */
  spread: 1,
  /** How much the space around the logo is kept empty, 0-1. */
  clear: 0,
  /** Size of that space against its full, wide-screen size; the logo is smaller on a phone. */
  clearSize: 1,
  /** Line strength against the page's own, which is quiet enough to sit behind text. */
  gain: 1,
  /** How red the thick contour lines are, 0-1. The 404 page turns them red. */
  red: 0,
};

/** Line strength while the logo is alone on screen. */
export const LOGO_GAIN = 2.6;

export function resetTerrain() {
  terrain.spread = 1;
  terrain.clear = 0;
  terrain.clearSize = 1;
  terrain.gain = 1;
  terrain.red = 0;
}
