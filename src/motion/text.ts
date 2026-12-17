/* ============================================================================
   TEXT REVEAL
   ----------------------------------------------------------------------------
   Splits a text element and animates its pieces in.

   Three units, chosen by how much text there is — this is the whole art of it:

     chars  Hero-scale headings only. Per-character stagger on a paragraph is
            the single most common way an otherwise good site starts looking
            like a template: a hundred elements animating for two seconds while
            the visitor waits to be allowed to read.
     words  Section headings and short statements.
     lines  Body copy. The line is the unit the eye actually reads in, so a
            line-level rise reads as the text arriving rather than assembling.

   Reduced motion skips the split entirely. There is no reason to shatter a
   heading into ninety spans for someone who will only ever see it fade.
   ========================================================================== */

import { animate, stagger as animeStagger, split, utils } from 'animejs';
import type { TextSplitter } from 'animejs';
import { duration as D, ease as E, stagger as S, travel } from './config';
import { prefersReducedMotion, viewportWidth } from './env';
import { scaleDistance } from './config';

export type TextRevealUnit = 'chars' | 'words' | 'lines';

export type TextRevealOptions = {
  unit?: TextRevealUnit;
  /** ms before the first piece moves. */
  delay?: number;
  duration?: number;
  /** ms between pieces. Defaults to the per-unit value from config. */
  stagger?: number;
  /** Rise distance in px. Scaled down on narrow viewports. */
  distance?: number;
  /** Wrap each piece in a clipping box so it rises from behind a mask. */
  mask?: boolean;
  /** Blur that resolves as the piece settles. Off for long copy — it is a
   *  filter animation, and dozens of them at once is genuinely expensive. */
  blur?: boolean;
  onComplete?: () => void;
};

export type TextRevealController = {
  /** Play the reveal. Safe to call once; later calls are ignored. */
  play: (extraDelay?: number) => void;
  /** Restore the original markup and drop the ResizeObserver the splitter owns. */
  revert: () => void;
};

/** Fonts change line breaks, so splitting into lines before the webfont lands
 *  produces a split against the fallback metrics. Resolves immediately when the
 *  API is missing or fonts are already in. */
export function whenFontsReady(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return Promise.resolve();
  // Raced against a deadline: text that is waiting on fonts is text the visitor
  // cannot read, so a font service that hangs must not hold the page hostage.
  return Promise.race([
    (document as Document).fonts.ready.then(() => undefined),
    new Promise<void>((resolve) => setTimeout(resolve, 1200)),
  ]);
}

const DEFAULT_MASK: Record<TextRevealUnit, boolean> = {
  // Per-character clipping fights letter-spacing and crops descenders on mixed
  // case, so characters rise unmasked and lean on blur instead.
  chars: false,
  words: true,
  lines: true,
};

const DEFAULT_STAGGER: Record<TextRevealUnit, number> = {
  chars: S.chars,
  words: S.words,
  lines: S.words,
};

/**
 * Prepare a text reveal. The element is split and hidden immediately; nothing
 * moves until `play()` is called, so the caller decides whether that is on
 * scroll, after the loader, or as part of a larger timeline.
 */
export function prepareTextReveal(
  el: HTMLElement | null,
  options: TextRevealOptions = {},
): TextRevealController {
  const noop: TextRevealController = { play: () => {}, revert: () => {} };
  if (!el) return noop;

  const unit = options.unit ?? 'words';

  // ── Reduced motion ──────────────────────────────────────────────────────
  // Opacity only, on the element as a whole. No split, no transform, no blur.
  if (prefersReducedMotion()) {
    let played = false;
    utils.set(el, { opacity: 0 });
    el.dataset.motion = 'ready';
    return {
      play(extra = 0) {
        if (played) return;
        played = true;
        animate(el, { opacity: 1, duration: D.fast, delay: (options.delay ?? 0) + extra, ease: 'linear' });
      },
      revert() {
        utils.remove(el);
        utils.set(el, { opacity: 1 });
      },
    };
  }

  const mask = options.mask ?? DEFAULT_MASK[unit];
  const distance = scaleDistance(options.distance ?? travel.md, viewportWidth());
  const step = options.stagger ?? DEFAULT_STAGGER[unit];
  const dur = options.duration ?? D.base;
  const blur = options.blur ?? unit !== 'lines';

  /** The hidden state each piece starts in and is animated out of. */
  const from: Record<string, number | string> = { y: distance, opacity: 0 };
  if (blur) from.filter = 'blur(9px)';

  // `accessible` keeps a visually-hidden copy of the original string in the
  // element and marks every generated span aria-hidden, so assistive tech reads
  // the sentence instead of spelling out a bag of one-character spans.
  const splitConfig: Record<string, unknown> = { accessible: true };
  if (unit === 'chars') {
    // Words are split too, not for animating but so long headings still wrap
    // at word boundaries once every character is an inline-block.
    splitConfig.words = true;
    splitConfig.chars = mask ? { wrap: 'clip' } : true;
  } else if (unit === 'words') {
    splitConfig.words = mask ? { wrap: 'clip' } : true;
  } else {
    splitConfig.lines = mask ? { wrap: 'clip' } : true;
  }

  let splitter: TextSplitter | null = null;
  try {
    splitter = split(el, splitConfig);
  } catch {
    // A split failure must never cost the visitor the text.
    return noop;
  }

  let pieces: HTMLElement[] = [];
  let staged = false;
  let played = false;
  let reverted = false;
  /** Set when play() is called before the pieces exist — see `stage` below. */
  let pendingDelay: number | null = null;

  const run = (extra: number) => {
    animate(pieces, {
      y: 0,
      opacity: 1,
      ...(blur ? { filter: 'blur(0px)' } : {}),
      duration: dur,
      delay: animeStagger(step, { start: (options.delay ?? 0) + extra }),
      ease: E.out,
      onComplete: () => {
        // Once the pieces have landed the text goes back to being plain text:
        // no compositor layer per glyph, no filter still attached to a heading
        // that has finished moving.
        pieces.forEach((piece) => {
          piece.style.transform = '';
          piece.style.filter = '';
          piece.style.opacity = '';
        });
        options.onComplete?.();
      },
    });
  };

  /** Capture the split pieces and hide them.
   *
   *  Split into its own step because line splitting is not synchronous: the
   *  splitter always defers it to `document.fonts.ready`, even when fonts have
   *  already loaded, so `splitter.lines` is still empty on the tick the
   *  constructor returns. Reading it there yields nothing and the paragraph
   *  stays hidden forever — which is exactly the class of bug this staging
   *  handshake exists to make impossible. */
  const stage = () => {
    if (reverted || !splitter) return;

    pieces =
      (unit === 'chars' ? splitter.chars : unit === 'words' ? splitter.words : splitter.lines) ?? [];

    // Whatever happened, the stylesheet's hidden state has to be released now.
    // Text nobody can read is a worse outcome than text that did not animate.
    el.dataset.motion = 'ready';

    if (!pieces.length) return;

    utils.set(pieces, from);
    staged = true;

    if (pendingDelay !== null) {
      const extra = pendingDelay;
      pendingDelay = null;
      run(extra);
    }
  };

  if (unit === 'lines') {
    whenFontsReady().then(stage);
  } else {
    stage();
  }

  return {
    play(extra = 0) {
      if (played) return;
      played = true;
      // A reveal can be triggered before the pieces exist — an element above
      // the fold with the intro gate already open. Remember the request and let
      // staging fire it.
      if (!staged) {
        pendingDelay = extra;
        return;
      }
      run(extra);
    },
    revert() {
      reverted = true;
      if (pieces.length) utils.remove(pieces);
      splitter?.revert();
    },
  };
}
