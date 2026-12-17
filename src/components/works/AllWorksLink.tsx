'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { animate, createAnimatable, stagger as animeStagger, utils } from 'animejs';
import type { AnimatableObject } from 'animejs';
import { projectTotal, selectedProjects } from '../../data/projects';
import { presentationFor } from '../../data/presentation';
import Magnetic from '../Magnetic';
import Reveal from '../Reveal';
import { allowsRichMotion, ease as E } from '../../motion';

/** Where the thumbnails gather around the words, as % of the link box. Loose
 *  and asymmetric on purpose — an archive being opened, not a grid. */
const SLOTS = [
  { left: '2%', top: '-58%', w: 112, depth: 0.6, rotate: -3 },
  { left: '26%', top: '78%', w: 90, depth: 1, rotate: 2 },
  { left: '47%', top: '-72%', w: 100, depth: 0.8, rotate: 1.5 },
  { left: '64%', top: '70%', w: 120, depth: 0.5, rotate: -2 },
  { left: '82%', top: '-50%', w: 94, depth: 0.9, rotate: 3 },
  { left: '93%', top: '46%', w: 82, depth: 0.7, rotate: -1.5 },
];

/**
 * The exit from Selected Works into the full archive.
 *
 * On hover the projects gather around the words — thumbnails fading and
 * settling into loose positions, each drifting with the pointer at its own
 * depth — so the link previews what it opens. On touch there is no hover to
 * reveal them with, and the words stand alone.
 */
export default function AllWorksLink() {
  const linkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const link = linkRef.current;
    if (!link || !allowsRichMotion()) return;

    const thumbs = Array.from(link.querySelectorAll<HTMLElement>('[data-thumb]'));
    const drifts: AnimatableObject[] = thumbs.map((thumb) =>
      createAnimatable(thumb, {
        x: { duration: 900, ease: E.track },
        y: { duration: 900, ease: E.track },
      }),
    );
    const faces = Array.from(link.querySelectorAll<HTMLElement>('[data-thumb-face]'));

    const enter = () =>
      animate(faces, {
        opacity: 1,
        scale: 1,
        duration: 620,
        ease: E.out,
        delay: animeStagger(45),
      });
    const leave = () => {
      animate(faces, { opacity: 0, scale: 0.86, duration: 320, ease: E.in, delay: animeStagger(20, { from: 'last' }) });
      drifts.forEach((d) => {
        d.x(0, 700, E.out);
        d.y(0, 700, E.out);
      });
    };
    const move = (event: PointerEvent) => {
      const rect = link.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      drifts.forEach((d, i) => {
        d.x(nx * 18 * SLOTS[i].depth);
        d.y(ny * 12 * SLOTS[i].depth);
      });
    };

    link.addEventListener('pointerenter', enter);
    link.addEventListener('pointerleave', leave);
    link.addEventListener('pointermove', move);
    link.addEventListener('focus', enter);
    link.addEventListener('blur', leave);

    return () => {
      link.removeEventListener('pointerenter', enter);
      link.removeEventListener('pointerleave', leave);
      link.removeEventListener('pointermove', move);
      link.removeEventListener('focus', enter);
      link.removeEventListener('blur', leave);
      drifts.forEach((d) => d.revert());
      utils.remove(faces);
    };
  }, []);

  return (
    <div className="page-shell pb-24 pt-20 sm:pb-28 lg:pb-36 lg:pt-28">
      <Reveal y={40} blur={false}>
        <Link
          ref={linkRef}
          href="/works"
          data-cursor="link"
          className="group relative inline-block focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-8 focus-visible:ring-offset-ink"
        >
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 hidden lg:block">
            {selectedProjects.slice(0, SLOTS.length).map((work, i) => {
              const cover = presentationFor(work.slug).cover;
              const slot = SLOTS[i];
              return (
                <span
                  key={work.slug}
                  data-thumb
                  className="absolute block"
                  style={{ left: slot.left, top: slot.top, width: slot.w }}
                >
                  <span
                    data-thumb-face
                    className="relative block overflow-hidden rounded-[6px] opacity-0"
                    style={{
                      aspectRatio: '4 / 5',
                      transform: `rotate(${slot.rotate}deg) scale(0.86)`,
                      background: presentationFor(work.slug).tone,
                    }}
                  >
                    <Image src={cover.src} alt="" fill sizes="160px" className="object-cover" />
                  </span>
                </span>
              );
            })}
          </span>

          <Magnetic>
            <span className="relative z-10 flex items-baseline gap-[0.3em] font-heading text-[clamp(2.4rem,8vw,7.6rem)] font-semibold uppercase leading-[0.9] tracking-[-0.02em] text-white">
              All works
              <span aria-hidden="true" className="mt-arrow text-[0.6em] text-white/70 transition-colors duration-500 group-hover:text-white">
                →
              </span>
            </span>
          </Magnetic>
          <span className="relative z-10 mt-5 block text-xs uppercase tracking-[0.3em] text-white/55">
            Complete project archive · {projectTotal} projects
          </span>
        </Link>
      </Reveal>
    </div>
  );
}
