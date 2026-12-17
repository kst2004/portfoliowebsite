'use client';

import Link from 'next/link';
import FilmPlayer from './FilmPlayer';
import Reveal from './Reveal';
import StatusChip from './StatusChip';
import { featuredProject, projectHref, projectTotal } from '../data/projects';
import { film, films } from '../data/kadhambas';
import { travel, useImageReveal, useTextReveal } from '../motion';

/**
 * The featured case study, straight after the hero.
 *
 * One project gets the page to itself before the gallery begins: its name, what
 * it is, its status, and the film — which is the fastest honest account of the
 * product there is. The film sits behind its poster and loads nothing until it
 * is played.
 */
export default function FeaturedProject() {
  const project = featuredProject;

  const titleRef = useTextReveal<HTMLHeadingElement>({
    unit: 'lines',
    mask: true,
    distance: 40,
    stagger: 110,
    blur: false,
  });
  const frameRef = useImageReveal<HTMLDivElement>({ style: 'up', duration: 900, amount: 0.12 });

  if (!project) return null;
  const href = projectHref(project);

  return (
    <section id="featured" aria-labelledby="featured-heading" className="pt-24 sm:pt-28 lg:pt-36">
      <div className="page-shell">
        <Reveal y={16} blur={false}>
          <p className="flex items-baseline justify-between border-b border-white/10 pb-5 text-xs uppercase tracking-[0.28em] text-white/60">
            <span>Featured case study</span>
            <span className="tabular-nums">
              {project.number} / {projectTotal}
            </span>
          </p>
        </Reveal>

        <div className="grid gap-8 pb-10 pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-end lg:gap-16 lg:pb-14 lg:pt-14">
          <div>
            <h2
              id="featured-heading"
              ref={titleRef}
              data-motion="pending"
              className="font-heading text-[clamp(2.8rem,8.6vw,8.6rem)] font-semibold uppercase leading-[0.88] tracking-[-0.02em] text-white"
            >
              Kadhamba&rsquo;s
              <br />
              Kitchen
            </h2>
            <Reveal y={travel.sm} blur={false} delay={0.2}>
              <p className="mt-5 text-xs uppercase tracking-[0.24em] text-white/60">
                {project.category} · {project.year}
              </p>
              <StatusChip status={project.status} note={project.statusNote} className="mt-4" />
            </Reveal>
          </div>

          <Reveal y={travel.md} blur={false} delay={0.25}>
            <p className="text-base leading-7 text-white/70 lg:text-[17px] lg:leading-8">{project.description}</p>
            <Link
              href={href}
              data-cursor="link"
              className="group mt-6 inline-flex min-h-11 items-center gap-3 text-xs font-medium uppercase tracking-[0.26em] text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-4 focus-visible:ring-offset-ink"
            >
              <span className="mt-underline">Read the case study</span>
              <span aria-hidden="true" className="mt-arrow mt-arrow--diagonal">
                ↗
              </span>
            </Link>
          </Reveal>
        </div>

        <div
          ref={frameRef}
          data-motion="pending"
          className="relative overflow-hidden rounded-[20px] outline outline-1 -outline-offset-1 outline-white/[0.08]"
        >
          <div data-reveal-inner>
            <FilmPlayer title={film.title} poster={film.poster} hd={film.hd} sd={film.sd} length={film.length} />
          </div>
        </div>

        <Reveal y={travel.sm} blur={false} delay={0.1}>
          <div className="mt-4 flex flex-col gap-2 text-[13px] leading-6 text-white/55 sm:flex-row sm:items-center sm:justify-between">
            <p>
              Film 1 of {films.length}: {film.blurb} Real product screens, illustrated people, original score.
            </p>
            <Link
              href={`${href}#film`}
              data-cursor="link"
              className="group inline-flex min-h-11 shrink-0 items-center gap-2 text-xs font-medium uppercase tracking-[0.24em] text-white/85 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              <span className="mt-underline">Watch all {films.length} films</span>
              <span aria-hidden="true" className="mt-arrow mt-arrow--diagonal">
                ↗
              </span>
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
