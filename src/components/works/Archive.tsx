'use client';

import Link from 'next/link';
import Image from 'next/image';
import Reveal from '../Reveal';
import Footer from '../Footer';
import { projectHref, projects, projectTotal, type Project } from '../../data/projects';
import StatusChip from '../StatusChip';
import { presentationFor } from '../../data/presentation';
import { useImageReveal, useParallax, useTextReveal } from '../../motion';

/**
 * Hand-placed composition. Each project's cover keeps its own proportions —
 * square mark, landscape signage, portrait product, wide render, portrait
 * poster — and the placements pair them against each other so no two
 * neighbours share a size, an edge or a rhythm. Parallax rates alternate so the
 * columns drift apart a little as the page moves.
 */
const PLACE: Record<string, { place: string; mobile: string; speed: number }> = {
  kadhambas: { place: 'lg:col-start-7 lg:col-span-6 lg:mt-36', mobile: '', speed: -0.02 },
  youros: { place: 'lg:col-start-2 lg:col-span-6 lg:mt-16', mobile: '', speed: 0.02 },
  rakshield: { place: 'lg:col-start-1 lg:col-span-6', mobile: '', speed: 0.02 },
  'smart-home': { place: 'lg:col-start-1 lg:col-span-6 lg:mt-12', mobile: 'w-[92%]', speed: 0.03 },
  'event-3d': { place: 'lg:col-start-6 lg:col-span-7 lg:mt-40', mobile: '', speed: -0.02 },
  'crave-theory': { place: 'lg:col-start-1 lg:col-span-5 lg:mt-16', mobile: 'w-[80%]', speed: 0.03 },
  'nashta-tiffins': { place: 'lg:col-start-8 lg:col-span-5 lg:mt-40', mobile: 'w-[88%] ml-auto', speed: -0.04 },
  'jersey-showcase-reel': { place: 'lg:col-start-2 lg:col-span-3 lg:mt-16', mobile: 'w-[66%]', speed: 0.05 },
  'fantasy-character-renders': { place: 'lg:col-start-6 lg:col-span-7 lg:mt-44', mobile: '', speed: -0.02 },
  'interior-visualization': { place: 'lg:col-start-1 lg:col-span-7 lg:mt-10', mobile: '', speed: 0.03 },
  'ppr-infra': { place: 'lg:col-start-9 lg:col-span-4 lg:mt-36', mobile: 'w-[70%] ml-auto', speed: -0.05 },
};

function ArchivePiece({ project }: { project: Project }) {
  const presentation = presentationFor(project.slug);
  const cover = presentation.cover;
  const layout = PLACE[project.slug] ?? { place: 'lg:col-span-6', mobile: '', speed: 0 };

  const driftRef = useParallax<HTMLDivElement>({ speed: layout.speed, max: 50 });
  const frameRef = useImageReveal<HTMLDivElement>({ style: 'up', duration: 700, amount: 0.12 });

  return (
    <figure className={`${layout.mobile} lg:ml-0 lg:w-auto ${layout.place}`}>
      <div ref={driftRef}>
        <Link
          href={projectHref(project)}
          data-shared-link={project.slug}
          data-cursor-label="View ↗"
          aria-label={`${project.number} of ${projectTotal}: ${project.title}, ${project.category}, ${project.year} — view project`}
          className="group block rounded-[12px] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-4 focus-visible:ring-offset-ink"
        >
          <div
            ref={frameRef}
            data-motion="pending"
            data-shared-key={project.slug}
            className="relative overflow-hidden rounded-[12px] outline outline-1 -outline-offset-1 outline-white/[0.06]"
            style={{ aspectRatio: `${cover.width} / ${cover.height}`, background: presentation.tone }}
          >
            <div data-reveal-inner className="absolute inset-0" style={{ filter: presentation.lift }}>
              <Image
                src={cover.src}
                alt={cover.alt}
                fill
                sizes="(max-width: 1024px) 92vw, 50vw"
                className={`${cover.fit === 'contain' ? 'object-contain' : 'object-cover'} transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]`}
              />
            </div>
          </div>

          <figcaption className="mt-5 flex items-start gap-4">
            <span className="pt-1.5 text-xs tabular-nums tracking-[0.2em] text-white/55">{project.number}</span>
            <div className="min-w-0 flex-1">
              <h2 className="font-heading text-[clamp(1.5rem,2.4vw,2.4rem)] font-semibold leading-[1.05] tracking-tight text-white transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1.5">
                {project.title}
              </h2>
              <p className="mt-2 text-xs uppercase tracking-[0.24em] text-white/60">
                {project.category} · {project.year}
              </p>
              <StatusChip status={project.status} note={project.statusNote} className="mt-3" />
            </div>
            <span aria-hidden="true" className="mt-arrow mt-arrow--diagonal pt-1.5 text-white/60">
              ↗
            </span>
          </figcaption>
        </Link>
      </div>
    </figure>
  );
}

/**
 * All Works — the complete archive, as a curated composition rather than a
 * list or a thumbnail grid. Numbers come from the canonical project list, so
 * the archive can never disagree with Selected Works about what "03" is.
 */
export default function Archive() {
  const titleRef = useTextReveal<HTMLHeadingElement>({
    trigger: 'intro',
    unit: 'lines',
    mask: true,
    distance: 44,
    blur: false,
  });

  return (
    <div className="page-ground relative min-h-screen text-white">
      <main id="main-content" className="overflow-x-clip">
        <section className="page-shell pb-12 pt-24 sm:pt-28 lg:pb-20">
          <div className="mb-14 flex items-center justify-between text-xs uppercase tracking-[0.3em] text-white/55 lg:mb-20">
            <Link href="/#works" className="mt-underline inline-flex min-h-11 items-center transition-colors hover:text-white">
              ← Back to home
            </Link>
            <span className="tabular-nums">{projectTotal} projects</span>
          </div>

          <div className="flex flex-col gap-8 border-b border-white/10 pb-10 lg:flex-row lg:items-end lg:justify-between">
            <h1
              ref={titleRef}
              data-motion="pending"
              className="font-heading text-[clamp(3.4rem,11vw,11rem)] font-semibold uppercase leading-[0.86] tracking-[-0.02em]"
            >
              All
              <br />
              Works
            </h1>
            <Reveal y={24} blur={false} delay={0.3} className="max-w-sm lg:pb-3 lg:text-right">
              <p className="text-sm leading-7 text-white/60 lg:text-base">
                Product, brand identity, visualization and 3D work. Every project carries its status.
              </p>
            </Reveal>
          </div>
        </section>

        <section className="page-shell pb-28 lg:pb-40">
          <div className="grid grid-cols-1 items-start gap-y-16 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-20">
            {projects.map((project) => (
              <ArchivePiece key={project.slug} project={project} />
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
