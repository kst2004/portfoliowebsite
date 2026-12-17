'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import LiquidGlass from './LiquidGlass';
import Reveal from './Reveal';
import SectionIntro from './SectionIntro';
import { experiments } from '../data/content';

/** The film: a frame from it. */
function FilmVisual() {
  return (
    <Image
      src="/projects/kadhambas/kadhambas-film-poster-brand.jpg"
      alt=""
      fill
      sizes="(max-width: 1024px) 92vw, 30vw"
      className="object-cover"
    />
  );
}

/** Liquid glass: the material itself, live, over a piece of work — move a
 *  pointer across it and the highlight follows. */
function GlassVisual() {
  return (
    <>
      <Image
        src="/works/interior-visualization/interior-render-2.png"
        alt=""
        fill
        sizes="(max-width: 1024px) 92vw, 30vw"
        className="object-cover"
      />
      <div className="absolute inset-0 flex items-center justify-center p-6">
        <LiquidGlass interactive className="flex h-[62%] w-[74%] items-end p-5">
          <span className="text-xs uppercase tracking-[0.24em] text-white/85">Glass · live</span>
        </LiquidGlass>
      </div>
    </>
  );
}

/** The motion system: its house easing curve, drawn, with a marker travelling
 *  on that same curve. Still under Reduce Motion. */
function MotionVisual() {
  return (
    <div className="absolute inset-0 flex flex-col justify-between bg-graphite p-6">
      <svg viewBox="0 0 100 60" preserveAspectRatio="none" className="h-[62%] w-full overflow-visible" aria-hidden="true">
        <line x1="0" y1="60" x2="100" y2="60" stroke="rgba(255,255,255,0.14)" strokeWidth="0.4" />
        <line x1="0" y1="0" x2="100" y2="0" stroke="rgba(255,255,255,0.14)" strokeWidth="0.4" strokeDasharray="1.5 2" />
        {/* cubic-bezier(0.22, 1, 0.36, 1) */}
        <path d="M0,60 C22,0 36,0 100,0" fill="none" stroke="white" strokeWidth="0.9" vectorEffect="non-scaling-stroke" />
      </svg>
      <div>
        <div className="relative h-px bg-white/15 [container-type:inline-size]">
          <span className="ease-demo absolute -top-[5px] left-0 block h-[11px] w-[11px] rounded-full bg-white" />
        </div>
        <p className="mt-4 font-mono text-xs text-white/60">cubic-bezier(0.22, 1, 0.36, 1)</p>
      </div>
    </div>
  );
}

const VISUAL: Record<string, () => ReactNode> = {
  film: FilmVisual,
  glass: GlassVisual,
  motion: MotionVisual,
};

/**
 * Experiments.
 *
 * Explorations rather than client work, and labelled as such. Each tile shows
 * the thing itself — a frame of the film, the glass material live under the
 * pointer, the motion system's own easing curve — not an illustration of it.
 */
export default function Experiments() {
  return (
    <section id="experiments" className="section-shell">
      <div className="page-shell">
        <SectionIntro kicker="Experiments">Where design and code are the same material.</SectionIntro>

        <Reveal stagger y={28} blur={false} amount={0.06} className="mt-14 grid gap-x-6 gap-y-14 lg:mt-20 lg:grid-cols-3">
          {experiments.map((item, index) => {
            const Visual = VISUAL[item.key];
            return (
              <article key={item.key} className="flex flex-col">
                <div className="relative aspect-[4/3] overflow-hidden rounded-[14px] bg-graphite outline outline-1 -outline-offset-1 outline-white/[0.08]">
                  <Visual />
                </div>
                <p className="mt-5 flex items-baseline justify-between text-xs uppercase tracking-[0.24em] text-white/55">
                  <span>Experiment {String(index + 1).padStart(2, '0')}</span>
                  <span>{item.tags.join(' · ')}</span>
                </p>
                <h3 className="mt-3 font-heading text-[clamp(1.4rem,2vw,1.9rem)] font-semibold leading-[1.1] tracking-tight text-white">
                  {item.title}
                </h3>
                <p className="mt-3 text-[15px] leading-7 text-white/65">{item.note}</p>
                {'href' in item && (
                  <Link
                    href={item.href}
                    data-cursor="link"
                    className="group mt-3 inline-flex min-h-11 items-center gap-3 self-start text-xs font-medium uppercase tracking-[0.26em] text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-4 focus-visible:ring-offset-ink"
                  >
                    <span className="mt-underline">{item.linkLabel}</span>
                    <span aria-hidden="true" className="mt-arrow mt-arrow--diagonal">
                      ↗
                    </span>
                  </Link>
                )}
              </article>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
