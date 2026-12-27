/* ============================================================================
   MOTION CONFIG
   ----------------------------------------------------------------------------
   Every duration, easing curve, travel distance and stagger on the site comes
   from this file. Nothing else hard-codes a number.

   The point is tunability: "the site feels slightly too eager" should be one
   edit to `duration.base`, not forty edits across twenty components. It also
   guarantees coherence — two sections animating at 620ms/outExpo read as one
   system, two sections at 500ms/easeOut and 800ms/cubic-bezier do not.
   ========================================================================== */

/** ── Timing ────────────────────────────────────────────────────────────────
 *  A deliberately small set. Anything that needs a duration picks the closest
 *  rung rather than inventing one; that is what makes the timing feel authored
 *  rather than accumulated.
 */
export const duration = {
  /** Pointer feedback that must feel instantaneous — press states, dot moves. */
  instant: 160,
  /** Hover in/out, small UI reactions. */
  fast: 320,
  /** The workhorse. Section reveals, card entrances, most transforms. */
  base: 620,
  /** Large elements — a hero image, a full-width panel. */
  slow: 900,
  /** Reserved for the page-load sequence and the hero. Used sparingly. */
  cinematic: 1200,
} as const;

/** ── Easing ────────────────────────────────────────────────────────────────
 *  `out` is the house curve: a fast start that decays long. It is what makes
 *  motion read as expensive — the element arrives quickly, then settles, the
 *  way a heavy object with good damping does.
 *
 *  Nothing uses a linear or symmetric ease for entrances. Symmetric curves
 *  (easeInOut) are for things that travel *through* the viewport, not things
 *  that arrive in it.
 */
export const ease = {
  /** House curve — entrances, reveals, arrivals. */
  out: 'cubicBezier(0.22, 1, 0.36, 1)',
  /** Slightly softer tail, for large surfaces that shouldn't snap. */
  outSoft: 'cubicBezier(0.16, 1, 0.3, 1)',
  /** Departures — accelerates away instead of decaying in place. */
  in: 'cubicBezier(0.7, 0, 0.84, 0)',
  /** Travel across the viewport: transition panels, wipes. */
  inOut: 'cubicBezier(0.76, 0, 0.24, 1)',
  /** Cursor and magnetic tracking — no overshoot, just heavy damping. */
  track: 'cubicBezier(0.25, 1, 0.5, 1)',
} as const;

/** ── Travel ────────────────────────────────────────────────────────────────
 *  How far things move. Small numbers on purpose: distance is the fastest way
 *  to make motion look cheap. Anything over ~60px starts reading as a slide
 *  deck.
 *
 *  `scale()` shrinks these on small screens — a 56px rise is a third of a
 *  phone's viewport height but a tenth of a laptop's, so the identical number
 *  is a much louder gesture on mobile. See `scaleDistance` below.
 */
export const travel = {
  /** Metadata, captions, arrows. */
  xs: 8,
  /** Body copy, list items, nav links. */
  sm: 16,
  /** Standard section content. */
  md: 32,
  /** Headings and hero typography. */
  lg: 56,
} as const;

/** ── Stagger ───────────────────────────────────────────────────────────────
 *  Delay between siblings, in ms.
 */
export const stagger = {
  /** Characters in a heading — must stay tight or the word disassembles. */
  chars: 18,
  /** Words and short lines. */
  words: 34,
  /** Cards, list items, nav links. */
  items: 70,
  /** Distinct blocks within one section (heading → copy → CTA). */
  blocks: 110,
} as const;

/** ── Reveal thresholds ─────────────────────────────────────────────────────
 *  How much of an element must be visible before it animates. Low, because a
 *  reveal that fires when the element is already half-read is a reveal the
 *  visitor watched arrive late.
 */
export const threshold = {
  /** Standard sections. */
  section: 0.12,
  /** Tall elements where 12% is still most of a screen. */
  large: 0.05,
  /** Root margin — start slightly before the true edge so the first frame of
   *  the animation lands as the element crosses into view, not after. */
  rootMargin: '0px 0px -8% 0px',
} as const;

/** ── Parallax ──────────────────────────────────────────────────────────────
 *  Multiplier against scroll distance. 0.06 means the element drifts 6px for
 *  every 100px of page scroll. These are intentionally tiny — parallax should
 *  register as depth, and the moment it registers as *movement* the page feels
 *  unmoored.
 */
export const parallax = {
  /** Background washes, ambient glows. */
  back: 0.12,
  /** Large imagery. */
  mid: 0.07,
  /** Foreground detail, captions. */
  front: 0.04,
  /** Cap so a long page can never drift an element off its own layout. */
  maxOffset: 120,
} as const;

/** ── Magnetic ──────────────────────────────────────────────────────────────
 *  Pointer attraction on primary controls and navigation.
 *
 *  `max` is the rule that matters: no control ever travels more than 8px, however
 *  close the pointer gets. The effect should read as a material leaning toward
 *  you, never as an element being dragged — past about 10px it stops being felt
 *  and starts being watched.
 */
export const magnetic = {
  /** Radius around the control, in px, where attraction begins. */
  radius: 70,
  /** Fraction of the pointer's offset the control travels, before the cap. */
  pull: 0.25,
  /** Hard ceiling on the control's travel, px. */
  max: 8,
  /** The label inside travels less than its container — the gap between the
   *  two is what gives the control depth. */
  labelPull: 0.12,
  labelMax: 4,
  /** Tracking response, ms. Long enough to lag the pointer with weight. */
  duration: 520,
  /** Return-to-rest, ms — slower than the approach, so release reads as relaxing. */
  releaseDuration: 700,
} as const;

/** ── Cursor ────────────────────────────────────────────────────────────────
 *  A dot at rest; a ring only when there is something to say. The dot tracks at
 *  90ms — effectively locked to the pointer, which keeps clicking honest — and
 *  the ring trails at 380ms, which is where the sense of weight comes from.
 */
export const cursor = {
  dotDuration: 90,
  ringDuration: 380,
  /** Ring diameter per state, px. `rest` and `nav` keep the ring collapsed. */
  size: { rest: 12, hover: 40, label: 86, press: 24, nav: 12 },
  /** Dot scale over navigation — the one state that answers with the dot. */
  navDotScale: 1.9,
} as const;

/** ── Page load ─────────────────────────────────────────────────────────────
 *  The first visit of a session plays the logo reveal once, in full; it is a
 *  signature, not a progress bar. `maxHold` is still a hard ceiling whatever is
 *  downloading, and repeat visits and Reduce Motion skip the loader entirely.
 */
export const load = {
  /** Length of the logo reveal, and so the shortest the loader can appear. */
  reveal: 2100,
  /** Absolute ceiling before the loader exits whatever the network is doing. */
  maxHold: 2800,
  /** The logo dissolving, and the page fading up in its place. */
  dissolve: 700,
  /** The contours easing from logo strength to page strength. */
  settle: 1300,
} as const;

/** ── Page transitions ──────────────────────────────────────────────────────
 *  Two kinds, and neither is a black screen.
 *
 *    fade    Page to page: the outgoing page recedes, the incoming one rises.
 *    shared  Project cards: the card's image expands and becomes the case
 *            study's hero, so the visitor enters the project instead of being
 *            sent to a different page.
 */
export const transition = {
  fadeOut: 280,
  fadeIn: 560,
  /** Card image growing from its slot toward the viewport. Deliberately long:
   *  it is nearly always redirected onto the hero frame part-way through. */
  sharedExpand: 900,
  /** The image settling onto the case study's hero frame, from wherever the
   *  expansion had reached. */
  sharedSettle: 560,
  /** The stand-in image dissolving into the real hero beneath it. */
  sharedFade: 220,
  /** If the route never resolves, the page must not be left hidden. */
  timeout: 2500,
} as const;

/** Distance scaling for small viewports.
 *
 *  Mobile does not get the desktop choreography shrunk to fit; it gets shorter
 *  travel on the same curves, so the *character* of the motion survives while
 *  the gesture stops overwhelming a small screen.
 */
export function scaleDistance(px: number, viewportWidth: number): number {
  if (viewportWidth < 640) return Math.round(px * 0.55);
  if (viewportWidth < 1024) return Math.round(px * 0.75);
  return px;
}

/** ── Selected Works exhibition ─────────────────────────────────────────────
 *  The pinned horizontal gallery. Card geometry is in fractions of the viewport
 *  width so the exhibition keeps its proportions on any screen; scroll distance
 *  is in fractions of its height so each project takes the same effort to pass.
 */
export const exhibition = {
  /** Active card width, × viewport width. Leaves the neighbours visible. */
  cardWidth: 0.78,
  /** Gap between cards, × viewport width. */
  gap: 0.035,
  /** Scroll distance spent per project, × viewport height. */
  segment: 0.85,
  /** Scroll held on the first project before the gallery starts to move. */
  leadIn: 0.1,
  /** Scroll held on the last project before the section releases. */
  tail: 0.3,
  /** A neighbour one full card from centre: scale and opacity. */
  recedeScale: 0.92,
  recedeOpacity: 0.4,
  /** Idle time after scrolling stops before the gallery settles on a project, ms. */
  settleDelay: 180,
  /** Duration of that settle and of keyboard/tick navigation, seconds (Lenis). */
  settleDuration: 0.9,
  /** Hover: image scale, card shift toward the pointer (px), tilt (deg). */
  hoverScale: 1.04,
  hoverShift: 6,
  hoverTilt: 1,
} as const;
