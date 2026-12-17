'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import {
  projectHref,
  projectTotal,
  selectedCount as projectCount,
  selectedProjects as projects,
} from '../../data/projects';
import StatusChip from '../StatusChip';
import { presentationFor } from '../../data/presentation';
import ProjectVisual from './ProjectVisual';
import { prefersReducedMotion } from '../../motion';

/**
 * Selected Works without the pinned exhibition: phones, tablets, touch-first
 * screens, and Reduce Motion at any size.
 *
 * A native horizontal scroller with snap points — the swipe, its momentum and
 * its accessibility belong to the browser, and the page's vertical scrolling is
 * never touched. It follows the same hierarchy as the exhibition: one project
 * dominates the screen, and its neighbours are held back (smaller, dimmer,
 * softly blurred) so nothing competes with it. On a wide screen the slide grows
 * to the exhibition's width and shows the full composition instead of a single
 * cover image.
 */
export default function MobileCarousel() {
  const [index, setIndex] = useState(0);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const scroller = scrollerRef.current;
    const fill = fillRef.current;
    if (!scroller || !fill) return;

    let frame: number | null = null;

    const read = () => {
      frame = null;
      const max = scroller.scrollWidth - scroller.clientWidth;
      const ratio = max > 0 ? scroller.scrollLeft / max : 0;
      fill.style.transform = `scaleX(${ratio.toFixed(4)})`;

      const slides = scroller.children;
      if (slides.length > 1) {
        const step = (slides[1] as HTMLElement).offsetLeft - (slides[0] as HTMLElement).offsetLeft;
        setIndex(Math.max(0, Math.min(projectCount - 1, Math.round(scroller.scrollLeft / step))));
      }
    };

    const onScroll = () => {
      if (frame === null) frame = requestAnimationFrame(read);
    };

    read();
    scroller.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      scroller.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, []);

  const goTo = (target: number) => {
    const scroller = scrollerRef.current;
    const slide = scroller?.children[Math.max(0, Math.min(projectCount - 1, target))] as HTMLElement | undefined;
    if (!scroller || !slide) return;
    scroller.scrollTo({
      left: slide.offsetLeft - (scroller.clientWidth - slide.clientWidth) / 2,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  const current = projects[index];

  return (
    <div>
      <div
        ref={scrollerRef}
        role="region"
        aria-label="Selected works — swipe to browse"
        className="mt-no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-[7vw] pb-2 sm:gap-6 sm:px-[14vw] lg:px-[11vw]"
      >
        {projects.map((p) => {
          const presentation = presentationFor(p.slug);
          return (
            <article
              key={p.slug}
              className={`mc-slide w-[86vw] shrink-0 snap-center sm:w-[72vw] lg:w-[78vw]${
                p.position === index ? '' : ' is-inactive'
              }`}
            >
              <Link
                href={projectHref(p)}
                data-shared-link={p.slug}
                data-hover-root
                data-cursor-label="View ↗"
                aria-label={`${p.number} of ${projectTotal}: ${p.title}, ${p.category}, ${p.year} — view project`}
                className="block rounded-[14px] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-4 focus-visible:ring-offset-ink"
              >
                <div
                  data-shared-key={p.slug}
                  className="relative aspect-[4/5] overflow-hidden rounded-[14px] outline outline-1 -outline-offset-1 outline-white/[0.06] sm:aspect-[16/11] lg:aspect-auto lg:h-[min(62vh,calc(100vh-300px))]"
                  style={{ background: presentation.tone }}
                >
                  {/* A single cover image on narrow screens; the full composition
                      from the width where it has room to read. */}
                  <div className="absolute inset-0 lg:hidden">
                    <Image
                      src={presentation.cover.src}
                      alt={presentation.cover.alt}
                      fill
                      sizes="(max-width: 640px) 86vw, 72vw"
                      className="object-cover"
                      style={presentation.cover.position ? { objectPosition: presentation.cover.position } : undefined}
                      priority={p.position === 0}
                    />
                  </div>
                  <div className="absolute inset-0 hidden lg:block">
                    <ProjectVisual presentation={presentation} />
                  </div>
                </div>

                <div className="mt-5 flex items-end justify-between gap-6">
                  <div className="min-w-0">
                    <p className="text-xs tabular-nums uppercase tracking-[0.3em] text-white/55">
                      {p.number} / {projectTotal}
                    </p>
                    <h3 className="mt-2 font-heading text-[clamp(1.6rem,4.4vw,2.6rem)] font-semibold leading-[1] tracking-tight text-white">
                      {p.title}
                    </h3>
                    <p className="mt-2 text-xs uppercase tracking-[0.24em] text-white/60">
                      {p.category} · {p.year}
                    </p>
                    <StatusChip status={p.status} note={p.statusNote} className="mt-3" />
                  </div>
                  <span className="hidden shrink-0 items-center gap-2 pb-1 text-xs font-medium uppercase tracking-[0.26em] text-white sm:flex">
                    View project <span aria-hidden="true">↗</span>
                  </span>
                </div>
                <span className="mt-4 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.26em] text-white sm:hidden">
                  View project <span aria-hidden="true">↗</span>
                </span>
              </Link>
            </article>
          );
        })}
      </div>

      <div className="page-shell mt-8 flex items-center gap-5">
        <p className="shrink-0 font-heading text-2xl font-semibold tabular-nums text-white">
          {current.number}
          <span className="ml-1 text-xs font-normal text-white/40">/ {projectTotal}</span>
        </p>
        <div className="order-2 flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            disabled={index === 0}
            aria-label="Previous project"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white/80 transition hover:border-white/50 disabled:opacity-25"
          >
            <span aria-hidden="true">←</span>
          </button>
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            disabled={index === projectCount - 1}
            aria-label="Next project"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white/80 transition hover:border-white/50 disabled:opacity-25"
          >
            <span aria-hidden="true">→</span>
          </button>
        </div>
        <span aria-hidden="true" className="relative order-3 h-px flex-1 bg-white/15">
          <span ref={fillRef} className="absolute inset-0 origin-left bg-white/80" style={{ transform: 'scaleX(0)' }} />
        </span>
      </div>
      <p className="sr-only" aria-live="polite">
        Project {current.number} of {projectTotal}: {current.title}
      </p>
    </div>
  );
}
