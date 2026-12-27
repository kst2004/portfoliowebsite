'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { animate, createAnimatable, createTimeline, utils } from 'animejs';
import type { AnimatableObject } from 'animejs';
import { disciplines } from '../data/content';
import GlassButton from './GlassButton';
import LiquidGlass from './LiquidGlass';
import Magnetic from './Magnetic';
import {
  allowsRichMotion,
  duration as D,
  ease as E,
  onIntroComplete,
  prefersReducedMotion,
  subscribePointer,
  useIsoLayoutEffect,
} from '../motion';

/** How far the portrait leans with the pointer, in px at the screen edge. */
const POINTER_LEAN = 12;

/** Entrance timing, ms after the intro gate opens. The navigation runs on the
 *  same clock (logo at 150, links at 250 — see Navbar), so the whole first
 *  screen is one score rather than two sequences that happen to overlap. */
/**
 * The portrait's entrance: a calm fade while the photograph settles from slightly
 * larger and lower into place, with a faint softness clearing as it lands.
 * Reduced motion gets a plain fade.
 */
function prepareSettleReveal(container: HTMLElement | null, frame: HTMLElement | null, reduced: boolean) {
  if (!container) return { play: (_at?: number) => {}, revert: () => {} };
  if (frame) { utils.set(frame, { opacity: 0 }); frame.dataset.motion = 'ready'; }
  const img = container.querySelector('[data-reveal-inner]') as HTMLElement | null;
  utils.set(container, { opacity: 0 });
  if (img && !reduced) utils.set(img, { scale: 1.06, y: 18, filter: 'grayscale(1) blur(6px)' });
  container.dataset.motion = 'ready';
  let played = false;
  return {
    play(at = 0) {
      if (played) return;
      played = true;
      if (frame) animate(frame, { opacity: 1, duration: reduced ? D.fast : 900, delay: at, ease: reduced ? 'linear' : E.out });
      animate(container, { opacity: 1, duration: reduced ? D.fast : 1100, delay: at, ease: reduced ? 'linear' : E.out });
      if (img && !reduced) {
        animate(img, {
          scale: [1.06, 1],
          y: [18, 0],
          filter: ['grayscale(1) blur(6px)', 'grayscale(1) blur(0px)'],
          duration: 1600,
          delay: at,
          ease: E.outSoft,
          onComplete: () => { img.style.filter = ''; img.style.transform = ''; },
        });
      }
    },
    revert() {
      utils.remove([container, img, frame].filter(Boolean) as HTMLElement[]);
      utils.set([container, frame].filter(Boolean) as HTMLElement[], { opacity: 1 });
      if (img) { img.style.filter = ''; img.style.transform = ''; }
    },
  };
}

const AT = {
  kicker: 400,
  first: 500,
  last: 650,
  body: 800,
  portrait: 950,
  cta: 1100,
  hint: 1300,
} as const;

/**
 * The hero.
 *
 * The typography is revealed, not faded: every line sits inside an
 * `overflow: hidden` box and rises into it from below, so the words read as
 * physically uncovered. The pieces arrive one after another on a hand-set
 * score — label, first name, last name, then the supporting copy, the portrait,
 * and the calls to action — and never all at once.
 */
export default function Hero() {
  const kickerRef = useRef<HTMLSpanElement>(null);
  const firstRef = useRef<HTMLSpanElement>(null);
  const lastRef = useRef<HTMLSpanElement>(null);
  const roleRef = useRef<HTMLHeadingElement>(null);
  const taglineWrapRef = useRef<HTMLUListElement>(null);
  const introRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLAnchorElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const leanRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  // ── Entrance ────────────────────────────────────────────────────────────
  useIsoLayoutEffect(() => {
    const reduced = prefersReducedMotion();

    const masked = [kickerRef.current, firstRef.current, lastRef.current].filter(Boolean) as HTMLElement[];
    const faded = [
      roleRef.current,
      taglineWrapRef.current,
      introRef.current,
      ctaRef.current,
      hintRef.current,
    ].filter(Boolean) as HTMLElement[];

    if (reduced) {
      utils.set([...masked, ...faded], { opacity: 0 });
    } else {
      // Below the lip of their masks — hidden by the clip, not by opacity.
      utils.set(masked, { y: '108%' });
      utils.set(faded, { opacity: 0, y: 30 });
    }
    [...masked, ...faded].forEach((el) => {
      el.dataset.motion = 'ready';
    });

    const portrait = prepareSettleReveal(portraitRef.current, frameRef.current, reduced);

    let timeline: ReturnType<typeof createTimeline> | null = null;

    const stop = onIntroComplete(() => {
      if (reduced) {
        animate([...masked, ...faded], { opacity: 1, duration: D.fast, ease: 'linear' });
        portrait.play();
        return;
      }

      const line = { y: '0%', duration: 900, ease: E.out };
      const rise = { opacity: 1, y: 0, duration: 700, ease: E.out };

      timeline = createTimeline()
        .add(kickerRef.current!, line, AT.kicker)
        .add(firstRef.current!, line, AT.first)
        .add(lastRef.current!, line, AT.last)
        .add(roleRef.current!, rise, AT.body)
        .add(taglineWrapRef.current!, rise, AT.body + 80)
        .add(introRef.current!, rise, AT.body + 160)
        .add(ctaRef.current!, rise, AT.cta)
        .add(hintRef.current!, rise, AT.hint);

      portrait.play(AT.portrait);
    });

    return () => {
      stop();
      timeline?.revert();
      portrait.revert();
      utils.remove([...masked, ...faded]);
    };
  }, []);

  // ── Pointer lean ────────────────────────────────────────────────────────
  useEffect(() => {
    const el = leanRef.current;
    if (!el || !allowsRichMotion()) return;

    const lean: AnimatableObject = createAnimatable(el, {
      x: { duration: 1100, ease: E.track },
      y: { duration: 1100, ease: E.track },
    });

    const stop = subscribePointer(({ x, y, active }) => {
      if (!active) {
        lean.x(0);
        lean.y(0);
        return;
      }
      lean.x(((x / window.innerWidth) * 2 - 1) * POINTER_LEAN);
      lean.y(((y / window.innerHeight) * 2 - 1) * POINTER_LEAN * 0.6);
    });

    return () => {
      stop();
      lean.revert();
      el.style.transform = '';
    };
  }, []);

  return (
    <section id="top" className="section-shell relative overflow-hidden !pb-10 pt-32 sm:pt-36">
      <div className="page-shell relative z-10 grid items-start gap-10 sm:gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div className="space-y-7 sm:space-y-9">
          <div className="space-y-5">
            <p className="overflow-hidden pb-1">
              <span ref={kickerRef} data-motion="pending" className="kicker !mb-0">
                Design, 3D &amp; Motion
              </span>
            </p>

            <h1 className="font-heading text-[clamp(3rem,7.2vw,7.4rem)] font-semibold uppercase leading-[0.9] tracking-[0.06em] text-white">
              <span className="block overflow-hidden pb-[0.06em]">
                <span ref={firstRef} data-motion="pending" className="block">
                  Saiteja
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.06em]">
                <span ref={lastRef} data-motion="pending" className="block">
                  Kolan
                </span>
              </span>
            </h1>

            <h2
              ref={roleRef}
              data-motion="pending"
              className="max-w-[18ch] font-heading text-[clamp(1.5rem,3vw,2.6rem)] font-medium leading-[1.12] tracking-tight text-white/85"
            >
              I design, visualize and build digital products.
            </h2>

            {/* The five disciplines, all readable at once — a rotating line
                would show one and hide four. */}
            <ul
              ref={taglineWrapRef}
              data-motion="pending"
              aria-label="Disciplines"
              className="flex max-w-xl flex-wrap gap-x-5 gap-y-2 text-xs uppercase tracking-[0.2em] text-white/65"
            >
              {disciplines.map((discipline) => (
                <li key={discipline} className="flex items-center gap-5">
                  {discipline}
                </li>
              ))}
            </ul>
          </div>

          <p
            ref={introRef}
            data-motion="pending"
            className="max-w-xl text-base leading-7 text-white/70 sm:text-lg sm:leading-8"
          >
            Based in Hyderabad. Brand identity, 3D visualization and motion for clients across six
            industries, and a restaurant ordering platform designed and built end to end, in service
            since November 2026.
          </p>

          <div ref={ctaRef} data-motion="pending" className="flex flex-wrap gap-4">
            <Magnetic>
              <GlassButton as="a" href="#works" data-cursor="link">
                View Works
                <svg
                  className="mt-arrow"
                  aria-hidden="true"
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </GlassButton>
            </Magnetic>
            <Magnetic>
              <GlassButton as="a" href="#contact" variant="primary" data-cursor="link">
                Contact Me
              </GlassButton>
            </Magnetic>
          </div>
        </div>

        <div className="relative">
          <div ref={frameRef} data-motion="pending">
          <div ref={leanRef}>
            <LiquidGlass refract className="relative overflow-hidden p-3">
              <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/80 via-black/20 to-black/40" />
              <div ref={portraitRef} data-motion="pending" className="relative overflow-hidden rounded-[24px]">
                <Image
                  data-reveal-inner
                  src="/IMG_0010.jpg"
                  alt="Portrait of Saiteja Kolan"
                  width={900}
                  height={1200}
                  priority
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="h-[380px] w-full object-cover object-[center_18%] grayscale sm:h-[520px] lg:h-[680px]"
                />
              </div>
            </LiquidGlass>
          </div>
          </div>
        </div>
      </div>

      <div className="page-shell relative z-10 mt-8 flex justify-center lg:justify-start">
        <a
          ref={hintRef}
          href="#works"
          data-motion="pending"
          data-cursor="link"
          className="group flex min-h-11 flex-col items-center justify-center gap-2 text-white/55 transition-colors duration-300 hover:text-white/70"
        >
          <span className="text-xs uppercase tracking-[0.32em]">Scroll</span>
          <svg
            className="mt-arrow mt-arrow--down"
            aria-hidden="true"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 5v14M5 12l7 7 7-7" />
          </svg>
        </a>
      </div>
    </section>
  );
}
