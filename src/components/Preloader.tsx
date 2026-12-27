'use client';

import { useEffect, useRef, useState } from 'react';
import { animate, cubicBezier, utils } from 'animejs';
import { ease as E, load as L, markIntroComplete } from '../motion';

/**
 * The load sequence: the SK logo reveal.
 *
 * Rendered in the server HTML, not mounted from an effect — that is the whole
 * design. A loader that appears after hydration is a loader the visitor watches
 * *cover* the page they were already reading, which is worse than no loader.
 * This one is painted on the first frame and an inline script in <head> removes
 * it before paint on repeat visits, so it is either there from the start or
 * never there at all.
 *
 * ── The animation ──────────────────────────────────────────────────────────
 * The same choreography as the logo film (kadhambas-film/src/logo/LogoReveal.tsx)
 * at twice the speed, drawn live rather than played as a video: nothing to
 * download, sharp at any size. Every position is a function of the film's frame
 * number, so the keyframes below can be compared with the film line by line.
 *
 * The contour lines are a separate chunk, fetched only when the loader actually
 * plays. If they arrive late they join part-drawn; if they never arrive the
 * logo still plays on plain Ink.
 *
 * The exit resolves the intro gate as it *begins*, so the hero's first frames
 * play through the tail of the wipe. Two animations overlapping by 300ms read
 * as one gesture; the same two in sequence read as waiting.
 */

const CHEVRON =
  'M224.2 44.53 156.8 121.57 176.99 145.01 203.89 176.35 265.13 247.98 290.34 247.94 272.43 226.82 182.35 121.53 228.24 69.27 281.84 8.14 256.04 8.09 224.2 44.53Z';

/** Echoes of the K's chevron, nearest first, in the brand's Silver, Grey and Graphite. */
const ECHOES = ['#b4b4b4', '#646464', '#131313', '#131313', '#131313', '#131313', '#131313', '#131313'];

/** The film frame the loader plays to; `L.reveal` is how long that takes. */
const LAST_FRAME = 252;

const sweep = cubicBezier(0.16, 1, 0.3, 1);
const travel = cubicBezier(0.7, 0, 0.2, 1);
const draw = cubicBezier(0.6, 0, 0.15, 1);
const linear = (t: number) => t;

type Ease = (t: number) => number;
const between = (f: number, a: number, b: number, ease: Ease) => ease(Math.min(1, Math.max(0, (f - a) / (b - a))));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Zoom interpolated by area, which is what looks even to the eye. */
const zoomMix = (a: number, b: number, t: number) => Math.sqrt(mix(a * a, b * b, t));

function zoomTrack(f: number, keys: [frame: number, zoom: number, ease: Ease][]) {
  for (let i = 1; i < keys.length; i++) {
    const [from, a] = keys[i - 1];
    const [to, b, ease] = keys[i];
    if (f <= to) return zoomMix(a, b, between(f, from, to, ease));
  }
  return keys[keys.length - 1][1];
}

export default function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  // Starts true so the server and the first client render agree. The effect
  // below unmounts it immediately when the head script has already dismissed it.
  const [mounted, setMounted] = useState(true);

  useEffect(() => {
    const root = rootRef.current;
    const svg = svgRef.current;

    // Already dismissed before paint — repeat visit, or Reduce Motion.
    if (!root || !svg || document.documentElement.classList.contains('intro-done')) {
      markIntroComplete();
      setMounted(false);
      return;
    }

    try {
      sessionStorage.setItem('sk-intro', '1');
    } catch {
      // Storage can be blocked; the loader then simply plays again next time.
    }

    const part = (name: string) => svg.querySelector<SVGElement>(`[data-part="${name}"]`)!;
    const camera = part('camera');
    const chevron = part('chevron');
    const stem = part('stem');
    const spine = part('spine');
    const terrain = part('terrain');
    const lines = part('lines');
    // painted furthest first, so reversed to put the nearest at index 0
    const echoes = Array.from(svg.querySelectorAll<SVGElement>('[data-echo]')).reverse();
    let contours: { el: SVGPathElement; start: number }[] = [];

    // The artwork is 1920 × 1080 filling the screen, so a phone sees only a
    // middle slice of it. The zoom is capped to keep the whole mark in view.
    const slice = window.innerWidth / Math.max(window.innerWidth / 1920, window.innerHeight / 1080);
    const cap = (slice * 0.88) / 298;
    const rest = Math.min(1.5, (slice * 0.72) / 298);

    const paint = (f: number) => {
      const zoom = zoomTrack(f, [
        [0, 5.6, linear],
        [56, 5.2, linear],
        [124, Math.min(2.2, cap), travel],
        [150, Math.min(2.12, cap), linear],
        [210, rest, travel],
      ]);
      const focus = mix(-215, -150, between(f, 56, 124, travel));
      camera.setAttribute('transform', `translate(960 540) scale(${zoom}) translate(${focus} -128)`);
      chevron.setAttribute('transform', `translate(${mix(420, 0, between(f, 0, 40, sweep))} 0)`);

      echoes.forEach((el, i) => {
        const lag = i * 2;
        const lane = (i + 1) * 51;
        const x =
          f < 40 + lag
            ? mix(lane + 420, lane + 8, between(f, lag, 40 + lag, sweep))
            : f < 58 + lag
              ? mix(lane + 8, lane, between(f, 40 + lag, 58 + lag, linear))
              : mix(lane, 0, between(f, 58 + lag, 92 + lag, travel));
        el.setAttribute('transform', `translate(${x} 0)`);
        el.style.display = x === 0 ? 'none' : '';
      });

      stem.setAttribute('transform', `translate(0 ${mix(-160, 0, between(f, 100, 134, draw))})`);
      spine.setAttribute('stroke-dashoffset', String(1 - between(f, 112, 178, draw)));

      const pull = zoomTrack(f, [
        [118, 1.5, linear],
        [150, 1.47, linear],
        [210, 1.03, travel],
        [300, 1, linear],
      ]);
      terrain.setAttribute('transform', `translate(960 540) scale(${pull}) translate(-960 -540)`);
      for (const { el, start } of contours) {
        const drawn = between(f, start, start + 76, travel);
        el.style.display = drawn === 0 ? 'none' : '';
        el.setAttribute('stroke-dashoffset', String(1 - drawn));
      }
    };

    const playhead = { frame: 0 };
    let cancelled = false;
    let exited = false;

    const reveal = animate(playhead, {
      frame: LAST_FRAME,
      duration: L.reveal,
      ease: 'linear',
      onUpdate: () => paint(playhead.frame),
    });
    paint(0);

    import('../data/loader-contours')
      .then(({ CONTOURS }) => {
        if (cancelled || exited) return;
        contours = CONTOURS.map(({ d, index, dist }) => {
          const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          el.setAttribute('d', d);
          el.setAttribute('pathLength', '1');
          el.setAttribute('stroke-dasharray', '1 2');
          el.setAttribute('stroke-opacity', index ? '0.8' : '0.4');
          el.setAttribute('stroke-width', index ? '1.8' : '1.3');
          return { el, start: 110 + Math.min(dist, 1.3) * 48 };
        });
        lines.replaceChildren(...contours.map((c) => c.el));
        paint(playhead.frame);
      })
      .catch(() => {});

    // ── Exit ────────────────────────────────────────────────────────────────
    const exit = () => {
      if (exited) return;
      exited = true;

      animate(root, {
        // Continues upward off the top rather than fading in place — the
        // page underneath is uncovered by something leaving, which is what
        // makes the hero feel like it was there all along.
        y: '-100%',
        duration: L.exit,
        ease: E.inOut,
        onBegin: () => {
          // Resolved here, not onComplete: the hero starts moving while the
          // panel is still clearing the viewport.
          markIntroComplete();
        },
        onComplete: () => {
          // Only now: this class hides the panel, so any earlier would skip the wipe.
          document.documentElement.classList.add('intro-done');
          setMounted(false);
        },
      });
    };

    // Leaves once the reveal has played and the document is ready, or at the ceiling.
    const startedAt = performance.now();
    let hold = 0;
    const schedule = () => {
      hold = window.setTimeout(exit, Math.max(0, L.reveal - (performance.now() - startedAt)));
    };

    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });

    const ceiling = window.setTimeout(exit, L.maxHold);

    return () => {
      cancelled = true;
      window.removeEventListener('load', schedule);
      window.clearTimeout(hold);
      window.clearTimeout(ceiling);
      reveal.pause();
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
      <svg
        ref={svgRef}
        viewBox="0 0 1920 1080"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        focusable="false"
      >
        <defs>
          <mask id="loader-spine" maskUnits="userSpaceOnUse" x={-20} y={-20} width={340} height={300}>
            {/* One line down the middle of the S. Only the real pieces are painted, so the stencil cuts show. */}
            <path
              data-part="spine"
              d="M136 17.5 L64 17.5 C38 18 22 30 13 47 C6 70 14 84 28 98 L98 168 C114 184 120 200 115 214 C104 232 88 238.5 68 238.5 L6 238.5"
              fill="none"
              stroke="#fff"
              strokeWidth={48}
              pathLength={1}
              strokeDasharray="1 2"
              strokeDashoffset={1}
            />
          </mask>
          <clipPath id="loader-stem">
            <path data-part="stem" d="M130 -33 L170 12 L170 302 L130 257Z" transform="translate(0 -160)" />
          </clipPath>
          {/* Keeps the contours out of the logo's clear space. */}
          <radialGradient id="loader-clear" gradientUnits="userSpaceOnUse" cx={0} cy={0} r={1} gradientTransform="translate(960 540) scale(680 540)">
            <stop offset="0.5" stopColor="#000" />
            <stop offset="1" stopColor="#fff" />
          </radialGradient>
          <mask id="loader-terrain" maskUnits="userSpaceOnUse" x={-200} y={-200} width={2320} height={1480}>
            <rect x={-200} y={-200} width={2320} height={1480} fill="url(#loader-clear)" />
          </mask>
        </defs>

        <g data-part="terrain">
          <g data-part="lines" mask="url(#loader-terrain)" fill="none" stroke="#646464" />
        </g>

        {/* Starts with everything off to the right or masked, so the first paint is plain Ink. */}
        <g data-part="camera" transform="translate(960 540) scale(5.6) translate(-215 -128)">
          {ECHOES.map((tone, i) => (
            <path key={i} data-echo d={CHEVRON} fill={tone} transform={`translate(${(i + 1) * 51 + 420} 0)`} />
          )).reverse()}
          <path data-part="chevron" d={CHEVRON} fill="#fff" transform="translate(420 0)" />
          <path d="M141.78 247.98 160.96 247.93 160.94 146.75 141.79 125.16 141.78 247.98Z" fill="#fff" clipPath="url(#loader-stem)" />
          <g mask="url(#loader-spine)" fill="#fff">
            <path d="M64.66 27.09C54.49 27.35 45.08 29.22 36.2 33.49C29.7 36.58 24.2 40.74 19.77 46.58C17.74 44.35 16.09 42.38 13.93 40.31C22.42 21.06 40.31 8.65 61.55 8.04L132.46 8L132.45 27.09L64.65 27.09L64.66 27.09Z" />
            <path d="M107.23 159.78C119.34 172.23 123.46 189.6 119.3 206.58L115.55 202.11L95.38 177.26L77.6 158.85L60.53 141.37L44.29 124.73L32.6 112.72C28.05 108.04 23.48 103.75 19.27 98.78C8.3 85.79 5.81 68.82 9.77 52.34L14.65 57.65C18.38 61.71 21.62 65.82 24.36 70.64C27.52 76.2 30.87 81.39 35.34 85.97L46.88 97.79L59.36 110.63L69.92 121.45L81.45 133.28L92.48 144.63L107.23 159.78Z" />
            <path d="M10.13 248 10.03 229 67.39 228.97C75.46 228.92 82.98 227.53 90.35 224.51C97.57 221.5 103.74 217.04 108.98 211.1L115.06 218.17C111.94 224.49 107.81 230.23 102.49 234.97C93.58 243 82.67 247.16 70.61 247.9L10.13 248Z" />
          </g>
        </g>
      </svg>
    </div>
  );
}
