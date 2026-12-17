'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { animate, createAnimatable, utils } from 'animejs';
import type { AnimatableObject } from 'animejs';
import { capabilityGroups } from '../data/content';
import Reveal from './Reveal';
import SectionIntro from './SectionIntro';
import { allowsRichMotion, ease as E } from '../motion';

/** The project each discipline is best evidenced by — existing work only. */
const PREVIEW: Record<string, { src: string; alt: string }> = {
  Design: { src: '/works/crave-theory/crave-theory-logo.png', alt: '' },
  '3D & Motion': { src: '/works/interior-visualization/interior-render-2.png', alt: '' },
  'Product & Code': { src: '/projects/kadhambas/staff-orders-board.webp', alt: '' },
  Tools: { src: '/works/fantasy-character-renders/tojo-character-render-1.png', alt: '' },
};

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Capabilities as a large editorial list.
 *
 * Hovering a discipline brings its evidence up behind the type — a real project
 * image, dimmed so the words stay legible, drifting slightly with the pointer —
 * while the other rows step back. The type is the interface; the image is the
 * proof, kept just behind it.
 *
 * Touch devices never see the previews (there is no hover to summon them) and
 * lose nothing: every row's services are always printed beside it.
 */
export default function Capabilities() {
  const [active, setActive] = useState<number | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const drift = useRef<AnimatableObject | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const list = listRef.current;
    if (!stage || !list || !allowsRichMotion()) return;

    drift.current = createAnimatable(stage, {
      x: { duration: 1200, ease: E.track },
      y: { duration: 1200, ease: E.track },
    });

    const onMove = (event: PointerEvent) => {
      const rect = list.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      drift.current?.x(nx * 36);
      drift.current?.y(ny * 22);
    };
    list.addEventListener('pointermove', onMove);

    return () => {
      list.removeEventListener('pointermove', onMove);
      drift.current?.revert();
      drift.current = null;
      stage.style.transform = '';
    };
  }, []);

  // Crossfade the previews on the house curve; retargeting the same property
  // keeps a fast sweep down the list from stacking animations.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !allowsRichMotion()) return;
    const faces = Array.from(stage.querySelectorAll<HTMLElement>('[data-cap-preview]'));
    faces.forEach((face, i) => {
      const on = i === active;
      animate(face, {
        opacity: on ? 1 : 0,
        scale: on ? 1 : 1.06,
        duration: on ? 700 : 420,
        ease: on ? E.out : E.in,
      });
    });
    return () => {
      utils.remove(faces);
    };
  }, [active]);

  return (
    <section id="capabilities" className="section-shell">
      <div className="page-shell">
        <SectionIntro kicker="Capabilities">
          Design, 3D and code, practised as one toolkit.
        </SectionIntro>

        <div
          ref={listRef}
          className="relative mt-14 lg:mt-20"
          onPointerLeave={() => setActive(null)}
        >
          {/* Preview stage — behind the list, never interactive. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 hidden w-[46%] items-center lg:flex"
          >
            <div ref={stageRef} className="relative aspect-[4/3] w-full">
              {capabilityGroups.map((group) => (
                <div
                  key={group.title}
                  data-cap-preview
                  className="absolute inset-0 overflow-hidden rounded-[14px] opacity-0"
                >
                  <Image
                    src={PREVIEW[group.title]?.src ?? PREVIEW.Design.src}
                    alt=""
                    fill
                    sizes="46vw"
                    className="object-cover opacity-45 grayscale-[35%]"
                  />
                </div>
              ))}
            </div>
          </div>

          <Reveal stagger y={28} blur={false} amount={0.06}>
            {capabilityGroups.map((group, i) => {
              const dim = active !== null && active !== i;
              return (
                <div
                  key={group.title}
                  onPointerEnter={() => setActive(i)}
                  className="relative grid grid-cols-[3rem_minmax(0,1fr)] items-baseline gap-x-4 gap-y-3 border-t border-white/10 py-8 last:border-b sm:grid-cols-[4rem_minmax(0,1fr)_minmax(0,16rem)] lg:py-10"
                >
                  <span className="font-heading text-sm tabular-nums text-white/55">{pad(i + 1)}</span>
                  <h3
                    className={`font-heading text-[clamp(2rem,4.4vw,4.2rem)] font-semibold leading-[1] tracking-tight transition-[color,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      dim ? 'text-white/20' : 'text-white'
                    } ${active === i ? 'lg:translate-x-3' : ''}`}
                  >
                    {group.title}
                  </h3>
                  <ul
                    className={`col-start-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] uppercase tracking-[0.16em] transition-colors duration-500 sm:col-start-3 sm:block sm:space-y-1.5 sm:text-right ${
                      dim ? 'text-white/25' : 'text-white/60'
                    }`}
                    aria-label={`${group.title} services`}
                  >
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
