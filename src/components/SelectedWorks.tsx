'use client';

import { useState } from 'react';
import Exhibition from './works/Exhibition';
import MobileCarousel from './works/MobileCarousel';
import AllWorksLink from './works/AllWorksLink';
import Reveal from './Reveal';
import { selectedCount } from '../data/projects';
import { travel, useIsoLayoutEffect, useMotionCapabilities, useTextReveal } from '../motion';

/**
 * Selected Works.
 *
 * The exhibition is reserved for a wide screen with a real pointer and motion
 * allowed: pinning the page and converting scroll into horizontal travel is an
 * experiment that only pays off with room to show the neighbours and a mouse to
 * drag with. Everywhere else — phones, tablets, touch laptops, Reduce Motion —
 * the same projects sit in a native swipe carousel that never touches the
 * page's own scrolling.
 */
export default function SelectedWorks() {
  const [exhibit, setExhibit] = useState(false);
  const { reduced } = useMotionCapabilities();

  useIsoLayoutEffect(() => {
    const query = window.matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)');
    const check = () => setExhibit(query.matches);
    check();
    query.addEventListener('change', check);
    return () => query.removeEventListener('change', check);
  }, []);

  const titleRef = useTextReveal<HTMLHeadingElement>({
    unit: 'lines',
    mask: true,
    distance: 40,
    stagger: 110,
    blur: false,
  });

  return (
    <section id="works" aria-labelledby="works-heading">
      <div className="page-shell pb-12 pt-28 sm:pt-32 lg:pb-16 lg:pt-40">
        <div className="flex flex-col gap-8 border-b border-white/10 pb-10 lg:flex-row lg:items-end lg:justify-between">
          <h2
            id="works-heading"
            ref={titleRef}
            data-motion="pending"
            className="font-heading text-[clamp(3.4rem,11vw,11rem)] font-semibold uppercase leading-[0.86] tracking-[-0.02em] text-white"
          >
            Selected
            <br />
            Works
          </h2>
          <Reveal y={travel.md} blur={false} delay={0.25} className="max-w-sm lg:pb-3 lg:text-right">
            <p className="text-sm leading-7 text-white/60 lg:text-base">
              Product, brand identity, visualization and 3D work. Each project carries its status.
            </p>
            <p className="mt-4 text-xs tabular-nums uppercase tracking-[0.3em] text-white/55">
              ({String(selectedCount).padStart(2, '0')} projects)
            </p>
          </Reveal>
        </div>
      </div>

      {exhibit && !reduced ? <Exhibition /> : <MobileCarousel />}

      <AllWorksLink />
    </section>
  );
}
