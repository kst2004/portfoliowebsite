'use client';

import { useRef, type ReactNode } from 'react';
import { animate, stagger as animeStagger, utils } from 'animejs';
import {
  duration as D,
  ease as E,
  onIntroComplete,
  onReveal,
  prefersReducedMotion,
  scaleDistance,
  stagger as S,
  travel,
  useIsoLayoutEffect,
  viewportWidth,
} from '../motion';

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Seconds, to match the call sites this replaced. */
  delay?: number;
  /** Rise distance in px before viewport scaling. */
  y?: number;
  /** Horizontal travel in px. Used sparingly, to give a section a different
   *  character from the vertical rise everything else uses. */
  x?: number;
  /** Animate the wrapper's direct children in sequence instead of the wrapper
   *  as one block. For grids and lists. */
  stagger?: boolean;
  /** Fraction of the element that must be visible before it plays. */
  amount?: number;
  /** Blur that resolves as the element settles. Off for large surfaces — a
   *  filter on a full-width panel is the most expensive frame on the page. */
  blur?: boolean;
};

/**
 * The default section entrance: rise, fade, and resolve out of a slight blur.
 *
 * The blur is the part that does the work. Translate-and-fade alone is the most
 * common reveal on the internet and reads as such; a few pixels of blur
 * resolving on the same curve reads as something coming into focus, which is
 * both more expensive-looking and a better match for a page whose whole visual
 * language is glass and depth of field.
 *
 * Plays once. A section that re-animates every time it re-enters the viewport
 * turns scrolling back up into a performance, and the visitor scrolling back up
 * is usually looking for something they already read.
 */
export default function Reveal({
  children,
  className,
  delay = 0,
  y = travel.md,
  x = 0,
  stagger = false,
  amount,
  blur = true,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    /**
     * Strip every inline style the reveal wrote, once it has finished writing
     * them.
     *
     * This is not tidiness. The glass system owns `transform` on
     * `.lg--interactive:hover`, and an inline `transform` — even the identity
     * one an animation leaves behind at rest — outranks a stylesheet rule. A
     * card revealed without this step silently loses its hover lift forever.
     * Clearing also drops the compositor layers and the filter path that the
     * finished animation no longer needs.
     */
    const release = (elements: HTMLElement[]) => {
      elements.forEach((node) => {
        node.style.transform = '';
        node.style.filter = '';
        node.style.opacity = '';
      });
    };

    const reduced = prefersReducedMotion();
    const targets: HTMLElement[] = stagger
      ? (Array.from(el.children) as HTMLElement[])
      : [el];

    if (!targets.length) return;

    const width = viewportWidth();
    const distance = scaleDistance(y, width);
    const lateral = x ? scaleDistance(x, width) : 0;
    const delayMs = delay * 1000;

    // Stage before paint, then hand the hidden state from CSS to inline styles.
    // The attribute flip is what releases the stylesheet rule — until it
    // happens the element is hidden by CSS, after it the element is hidden by
    // the value this animation is about to move.
    if (reduced) {
      utils.set(targets, { opacity: 0 });
    } else {
      utils.set(targets, {
        opacity: 0,
        y: distance,
        ...(lateral ? { x: lateral } : {}),
        ...(blur ? { filter: 'blur(7px)' } : {}),
      });
    }
    el.dataset.motion = 'ready';

    let cancelled = false;
    let stopObserving: (() => void) | null = null;

    const play = () => {
      if (cancelled) return;

      if (reduced) {
        animate(targets, {
          opacity: 1,
          duration: D.fast,
          delay: delayMs,
          ease: 'linear',
          onComplete: () => release(targets),
        });
        return;
      }

      animate(targets, {
        opacity: 1,
        y: 0,
        ...(lateral ? { x: 0 } : {}),
        ...(blur ? { filter: 'blur(0px)' } : {}),
        duration: D.base,
        delay: stagger ? animeStagger(S.items, { start: delayMs }) : delayMs,
        ease: E.out,
        onComplete: () => release(targets),
      });
    };

    const stopWaiting = onIntroComplete(() => {
      if (!cancelled) stopObserving = onReveal(el, play, { amount, once: true });
    });

    return () => {
      cancelled = true;
      stopWaiting();
      stopObserving?.();
      utils.remove(targets);
    };
  }, [delay, y, x, stagger, amount, blur]);

  return (
    <div ref={ref} className={className} data-motion="pending">
      {children}
    </div>
  );
}
