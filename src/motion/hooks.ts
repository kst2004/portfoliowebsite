/* ============================================================================
   REACT BINDINGS
   ----------------------------------------------------------------------------
   Thin wrappers that give the motion primitives a component lifecycle.

   Every hook here follows the same contract: it returns a ref, does its work in
   an effect, and returns a cleanup that fully undoes it. That last part is not
   boilerplate — App Router keeps components mounted across soft navigations and
   StrictMode deliberately mounts twice in development, so a primitive that
   leaks a listener leaks it repeatedly and invisibly.
   ========================================================================== */

'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { attachMagnetic, type MagneticOptions } from './magnetic';
import { attachParallax, type ParallaxOptions } from './parallax';
import { onReveal } from './observer';
import { prepareTextReveal, type TextRevealOptions, whenFontsReady } from './text';
import { prepareImageReveal, type ImageRevealOptions } from './image';
import { onIntroComplete, isIntroComplete } from './ready';
import { onEnvChange, prefersReducedMotion, allowsRichMotion } from './env';

/** useLayoutEffect warns during SSR; every effect here touches the DOM, so on
 *  the server there is simply nothing to run. */
export const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

type TriggerOptions = {
  /** Run on scroll (default), or as soon as the intro finishes — the latter for
   *  content already on screen at load. */
  trigger?: 'scroll' | 'intro';
  amount?: number;
  once?: boolean;
};

/** Attach a magnetic pull to the returned element. */
export function useMagnetic<T extends HTMLElement = HTMLElement>(options: MagneticOptions = {}) {
  const ref = useRef<T>(null);
  const { radius, pull, max } = options;

  useEffect(() => attachMagnetic(ref.current, { radius, pull, max }), [radius, pull, max]);

  return ref;
}

/** Drift the returned element against the scroll. */
export function useParallax<T extends HTMLElement = HTMLElement>(options: ParallaxOptions = {}) {
  const ref = useRef<T>(null);
  const { speed, axis, max } = options;

  useEffect(() => attachParallax(ref.current, { speed, axis, max }), [speed, axis, max]);

  return ref;
}

/**
 * Fire a callback when the element enters view — the building block every
 * section-level composition sits on.
 */
export function useRevealTrigger<T extends HTMLElement = HTMLElement>(
  play: (el: T) => void,
  options: TriggerOptions = {},
) {
  const ref = useRef<T>(null);
  const playRef = useRef(play);
  playRef.current = play;

  const { trigger = 'scroll', amount, once = true } = options;

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    let cancelled = false;
    let stopObserving: (() => void) | null = null;

    const run = () => {
      if (!cancelled) playRef.current(el);
    };

    // Wait for the loader either way: a reveal that fires behind the loader is
    // a reveal nobody saw.
    const stopWaiting = onIntroComplete(() => {
      if (cancelled) return;
      if (trigger === 'intro') {
        run();
        return;
      }
      stopObserving = onReveal(el, run, { amount, once });
    });

    return () => {
      cancelled = true;
      stopWaiting();
      stopObserving?.();
    };
  }, [trigger, amount, once]);

  return ref;
}

/**
 * Split-text reveal on the returned element.
 *
 * The split is deferred until webfonts have loaded: splitting into lines
 * against fallback metrics produces breaks that are wrong the instant the real
 * face arrives, and the layout would shift underneath the reveal.
 */
export function useTextReveal<T extends HTMLElement = HTMLElement>(
  options: TextRevealOptions & TriggerOptions = {},
) {
  const ref = useRef<T>(null);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const { trigger = 'scroll', amount, unit, delay } = options;

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    let cancelled = false;
    let controller: { play: (d?: number) => void; revert: () => void } | null = null;
    let stopObserving: (() => void) | null = null;
    let stopWaiting: (() => void) | null = null;

    whenFontsReady().then(() => {
      if (cancelled) return;
      controller = prepareTextReveal(el, optionsRef.current);

      stopWaiting = onIntroComplete(() => {
        if (cancelled) return;
        if (trigger === 'intro') {
          controller?.play();
          return;
        }
        stopObserving = onReveal(el, () => controller?.play(), { amount, once: true });
      });
    });

    return () => {
      cancelled = true;
      stopWaiting?.();
      stopObserving?.();
      controller?.revert();
    };
  }, [trigger, amount, unit, delay]);

  return ref;
}

/** Clip-path image reveal on the returned container. */
export function useImageReveal<T extends HTMLElement = HTMLElement>(
  options: ImageRevealOptions & TriggerOptions & { skip?: boolean } = {},
) {
  const ref = useRef<T>(null);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const { trigger = 'scroll', amount, style, delay } = options;

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Already on screen — carried in by a shared-element transition. Playing
    // the entrance again would wipe away an image the visitor is looking at.
    if (optionsRef.current.skip) {
      el.dataset.motion = 'ready';
      return;
    }

    const controller = prepareImageReveal(el, optionsRef.current);
    let cancelled = false;
    let stopObserving: (() => void) | null = null;

    const stopWaiting = onIntroComplete(() => {
      if (cancelled) return;
      if (trigger === 'intro') {
        controller.play();
        return;
      }
      // Observe the parent, not the frame. The frame is clipped shut by the
      // reveal's own clip-path, and Chromium intersects against the clipped
      // area — a fully closed frame never registers as entering the viewport,
      // so the reveal would wait forever for itself.
      stopObserving = onReveal(el.parentElement ?? el, () => controller.play(), { amount, once: true });
    });

    return () => {
      cancelled = true;
      stopWaiting();
      stopObserving?.();
      controller.revert();
    };
  }, [trigger, amount, style, delay]);

  return ref;
}

/**
 * Live motion capabilities.
 *
 * Always reports the no-motion values on the first client render so the markup
 * matches what the server produced, then corrects after mount. Reading
 * matchMedia during render instead would emit different HTML on each side and
 * trip hydration for exactly the visitors who asked for less motion.
 */
export function useMotionCapabilities() {
  const [caps, setCaps] = useState({ reduced: false, rich: false });

  useEffect(() => {
    const sync = () => setCaps({ reduced: prefersReducedMotion(), rich: allowsRichMotion() });
    sync();
    return onEnvChange(sync);
  }, []);

  return caps;
}

/** Whether the load sequence has finished. */
export function useIntroComplete() {
  const [done, setDone] = useState(() => isIntroComplete());

  useEffect(() => onIntroComplete(() => setDone(true)), []);

  return done;
}
