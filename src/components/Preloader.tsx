'use client';

import { useEffect, useRef, useState } from 'react';
import { animate, createTimeline, stagger as animeStagger, utils } from 'animejs';
import Logo from './Logo';
import { duration as D, ease as E, load as L, markIntroComplete } from '../motion';

/**
 * The load sequence.
 *
 * Rendered in the server HTML, not mounted from an effect — that is the whole
 * design. A loader that appears after hydration is a loader the visitor watches
 * *cover* the page they were already reading, which is worse than no loader.
 * This one is painted on the first frame and an inline script in <head> removes
 * it before paint on repeat visits, so it is either there from the start or
 * never there at all.
 *
 * ── The budget ─────────────────────────────────────────────────────────────
 * `minHold` exists so a warm cache does not produce a 90ms flicker; `maxHold`
 * exists because nothing the network is doing justifies holding a visitor at a
 * black screen for longer. Between them the counter is driven by real readiness
 * — it accelerates to 100 the moment the document finishes loading rather than
 * play-acting a progress bar that was always going to take exactly 1.4 seconds.
 *
 * The exit resolves the intro gate as it *begins*, so the hero's first frames
 * play through the tail of the wipe. Two animations overlapping by 300ms read
 * as one gesture; the same two in sequence read as waiting.
 */
export default function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);

  // Starts true so the server and the first client render agree. The effect
  // below unmounts it immediately when the head script has already dismissed it.
  const [mounted, setMounted] = useState(true);

  useEffect(() => {
    const root = rootRef.current;

    // Already dismissed before paint — repeat visit, or Reduce Motion.
    if (!root || document.documentElement.classList.contains('intro-done')) {
      markIntroComplete();
      setMounted(false);
      return;
    }

    sessionStorage.setItem('sk-intro', '1');

    const startedAt = performance.now();
    const progress = { value: 0 };
    let exited = false;

    const paintCounter = () => {
      if (counterRef.current) {
        counterRef.current.textContent = String(Math.round(progress.value)).padStart(3, '0');
      }
    };

    // ── Entrance ────────────────────────────────────────────────────────────
    const intro = createTimeline({ defaults: { ease: E.out } })
      .add(markRef.current!, {
        // The mark wipes up into place rather than fading: on a black field a
        // fade has nothing to read against, where an edge travelling across the
        // glyphs does.
        clipPath: ['inset(100% 0% 0% 0%)', 'inset(0% 0% 0% 0%)'],
        y: [18, 0],
        duration: D.slow,
      })
      .add(barRef.current!, { scaleX: [0, 1], duration: L.maxHold, ease: 'outQuad' }, 0)
      .add(taglineRef.current!, { opacity: [0, 1], y: [10, 0], duration: D.base }, 260);

    // ── Counter ─────────────────────────────────────────────────────────────
    // Runs against the ceiling, then gets cut short by real readiness below.
    const counter = animate(progress, {
      value: 100,
      duration: L.maxHold,
      ease: 'outQuad',
      onUpdate: paintCounter,
    });

    // ── Exit ────────────────────────────────────────────────────────────────
    const exit = () => {
      if (exited) return;
      exited = true;

      counter.pause();

      createTimeline({ defaults: { ease: E.out } })
        .add(progress, {
          value: 100,
          duration: D.fast,
          ease: 'outQuad',
          onUpdate: paintCounter,
        })
        .add(
          [markRef.current!, taglineRef.current!, counterRef.current!, barRef.current!],
          { opacity: 0, y: -14, duration: D.fast, delay: animeStagger(40) },
          '-=140',
        )
        .add(
          root,
          {
            // Continues upward off the top rather than fading in place — the
            // page underneath is uncovered by something leaving, which is what
            // makes the hero feel like it was there all along.
            y: '-100%',
            duration: L.exit,
            ease: E.inOut,
            onBegin: () => {
              document.documentElement.classList.add('intro-done');
              // Resolved here, not onComplete: the hero starts moving while the
              // panel is still clearing the viewport.
              markIntroComplete();
            },
            onComplete: () => setMounted(false),
          },
          '-=60',
        );
    };

    // Readiness: the document, capped either side by the hold budget.
    const schedule = () => {
      const elapsed = performance.now() - startedAt;
      window.setTimeout(exit, Math.max(0, L.minHold - elapsed));
    };

    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });

    const ceiling = window.setTimeout(exit, L.maxHold);

    return () => {
      window.removeEventListener('load', schedule);
      window.clearTimeout(ceiling);
      intro.revert();
      counter.revert();
      utils.remove(root);
    };
  }, []);

  if (!mounted) return null;

  return (
    <div
      ref={rootRef}
      data-preloader
      aria-hidden="true"
      /* No display/flex utilities here on purpose — `.mt-loader` owns them, so
         that the no-JavaScript guard in motion.css cannot be outranked. */
      className="mt-loader fixed inset-0 z-[200] bg-ink"
    >
      <div ref={markRef}>
        <Logo className="h-20 w-auto text-white sm:h-28" decorative />
      </div>

      <p
        ref={taglineRef}
        className="mt-6 text-xs uppercase tracking-[0.4em] text-white/55"
      >
        Creative Technologist
      </p>

      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between px-6 pb-7 sm:px-10">
        <span
          ref={counterRef}
          className="font-heading text-xs tabular-nums tracking-[0.3em] text-white/55"
        >
          000
        </span>
        <span className="text-[9px] uppercase tracking-[0.34em] text-white/20">Loading</span>
      </div>

      <div className="absolute inset-x-0 bottom-0 h-px bg-white/10">
        <div ref={barRef} className="h-full origin-left bg-white/60" style={{ transform: 'scaleX(0)' }} />
      </div>
    </div>
  );
}
