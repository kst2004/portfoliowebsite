'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { animate, stagger, utils } from 'animejs';
import { ease as E, prefersReducedMotion, terrain } from '../../motion';

const RED = '#ee2a2e';

/**
 * The 404 page: the site's contour background is read as a map, its thick lines
 * turn red, a large outlined 404 traces itself in, and a "you are here" pin
 * marks the address the visitor tried. The lines go back to grey on leaving.
 */
export default function NotFoundScene() {
  const path = usePathname();
  const digits = useRef<SVGGElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = prefersReducedMotion();
    const state = { r: terrain.red };
    const toRed = animate(state, { r: 1, duration: reduced ? 1 : 1400, ease: E.out, onUpdate: () => { terrain.red = state.r; } });
    const strokes = digits.current?.querySelectorAll('text');
    // The map first: the red lines settle, then the words, then the 404 traces itself in, then the pin lands.
    if (copy.current) {
      const lines = copy.current.children;
      if (reduced) animate(copy.current, { opacity: 1, duration: 1 });
      else {
        utils.set(lines, { opacity: 0, y: 24 });
        animate(copy.current, { opacity: 1, duration: 1, delay: 1300 });
        animate(lines, { opacity: [0, 1], y: [24, 0], duration: 800, delay: stagger(110, { start: 1300 }), ease: E.out });
      }
    }
    if (strokes && reduced) strokes.forEach((t) => t.setAttribute('stroke-dashoffset', '0'));
    if (strokes && !reduced) animate(strokes, { strokeDashoffset: [1400, 0], duration: 1800, delay: stagger(220, { start: 2000 }), ease: E.inOut });
    if (pin.current) animate(pin.current, { opacity: [0, 1], duration: reduced ? 1 : 700, delay: reduced ? 0 : 3500, ease: E.out });
    return () => {
      toRed.pause();
      terrain.red = 0;
    };
  }, []);

  return (
    <main className="relative flex min-h-screen items-center overflow-hidden px-6 py-24 text-white sm:px-10">
      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
        <div ref={copy} style={{ opacity: 0 }}>
          <p className="mb-6 flex items-center gap-3 text-xs uppercase tracking-[0.32em]" style={{ color: RED }}>
            <span className="inline-block h-px w-10" style={{ background: RED }} />
            Error 404
          </p>
          <h1 className="font-heading text-[clamp(2.8rem,7vw,5.6rem)] font-semibold leading-[0.98] tracking-tight">
            Off the map.
          </h1>
          <p className="mt-6 max-w-md text-base leading-7 text-white/65">
            This address isn&apos;t on any map I&apos;ve drawn. The link may be old or mistyped, so let&apos;s get you back on track.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center rounded-full px-7 text-sm font-medium tracking-wide text-white transition hover:brightness-110"
              style={{ background: RED, boxShadow: '0 10px 40px rgba(238,42,46,0.35)' }}
            >
              ← Back to home
            </Link>
            <Link
              href="/works"
              className="inline-flex min-h-11 items-center rounded-full border border-white/20 px-7 text-sm tracking-wide text-white/75 transition hover:border-white/50 hover:text-white"
            >
              See all work
            </Link>
          </div>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[520px]">
          <svg viewBox="0 0 520 520" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
            <g ref={digits} fontFamily="inherit" fontWeight={700} fontSize={210} textAnchor="middle" fill="none" stroke="#ffffff" strokeWidth={3.2}>
              {['4', '0', '4'].map((d, i) => (
                <text key={i} x={110 + i * 150} y={300} strokeDasharray={1400} strokeDashoffset={1400} className="font-heading">
                  {d}
                </text>
              ))}
            </g>
          </svg>
          <div ref={pin} className="absolute inset-0" style={{ opacity: 0 }}>
          <svg viewBox="0 0 520 520" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
            {/* you are here */}
            <g transform="translate(260 395)">
              <circle r="46" fill="none" stroke={RED} strokeWidth="1" className="nf-ping" />
              <circle r="46" fill="none" stroke={RED} strokeWidth="1" className="nf-ping nf-ping--late" />
              <line x1="-70" x2="-18" y1="0" y2="0" stroke={RED} strokeWidth="1" opacity="0.7" />
              <line x1="18" x2="70" y1="0" y2="0" stroke={RED} strokeWidth="1" opacity="0.7" />
              <circle r="7" fill={RED} />
            </g>
          </svg>
          <p className="absolute left-1/2 top-[86%] -translate-x-1/2 whitespace-nowrap text-center text-[11px] uppercase tracking-[0.28em] text-white/55">
            You are here · <span style={{ color: RED }}>{path}</span>
          </p>
          </div>
        </div>
      </div>
    </main>
  );
}
