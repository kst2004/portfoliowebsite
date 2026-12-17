'use client';

import Image from 'next/image';
import Link from 'next/link';
import SectionIntro from './SectionIntro';
import { projectBySlug } from '../data/projects';
import { useImageReveal, useParallax } from '../motion';

type Tile = {
  slug: string;
  src: string;
  label: string;
  width: number;
  height: number;
  /** Placement on the 12-column desktop grid, including its vertical offset. */
  place: string;
  /** Mobile span on the 2-column grid. */
  span: 1 | 2;
  /** Parallax rate: positive drifts with the scroll, negative against it. */
  speed: number;
};

/** Hand-placed, not auto-flowed: sizes, orientations and vertical offsets are
 *  chosen so no two neighbours share an edge or a scale. Every image is from a
 *  real project and links to it. */
const TILES: Tile[] = [
  { slug: 'interior-visualization', src: '/works/interior-visualization/interior-render-2.png', label: 'Interior Viz', width: 3840, height: 2705, place: 'lg:col-start-1 lg:col-span-7', span: 2, speed: 0.03 },
  { slug: 'crave-theory', src: '/works/crave-theory/crave-theory-logo.png', label: 'Crave Theory', width: 3000, height: 3000, place: 'lg:col-start-9 lg:col-span-4 lg:mt-40', span: 1, speed: -0.05 },
  { slug: 'ppr-infra', src: '/works/ppr-infra/ppr-infra-brand-poster.jpg', label: 'PPR Poster', width: 3783, height: 5675, place: 'lg:col-start-2 lg:col-span-3 lg:mt-10', span: 1, speed: 0.06 },
  { slug: 'fantasy-character-renders', src: '/works/fantasy-character-renders/tojo-character-render-2.png', label: 'Fantasy Character', width: 1920, height: 1080, place: 'lg:col-start-6 lg:col-span-6 lg:mt-28', span: 2, speed: 0 },
  { slug: 'jersey-showcase-reel', src: '/works/jersey-showcase-reel/jersey-hero.png', label: 'Jersey Render', width: 2160, height: 3840, place: 'lg:col-start-1 lg:col-span-3 lg:mt-24', span: 1, speed: -0.04 },
  { slug: 'crave-theory', src: '/works/crave-theory/crave-theory-website-2.png', label: 'Web Interface', width: 1898, height: 868, place: 'lg:col-start-5 lg:col-span-5 lg:mt-48', span: 2, speed: 0.04 },
  { slug: 'nashta-tiffins', src: '/works/nashta-tiffins/nashta-tiffins-logo.png', label: 'Nashta Tiffins', width: 1600, height: 2000, place: 'lg:col-start-10 lg:col-span-3 lg:mt-6', span: 1, speed: -0.03 },
  { slug: 'nashta-tiffins', src: '/works/nashta-tiffins/nashta-tiffins-print.jpg', label: 'Print Design', width: 1280, height: 960, place: 'lg:col-start-2 lg:col-span-5 lg:mt-12', span: 2, speed: 0.05 },
  { slug: 'interior-visualization', src: '/works/interior-visualization/interior-render-4.png', label: 'Interior Viz', width: 3840, height: 2702, place: 'lg:col-start-8 lg:col-span-5 lg:mt-36', span: 2, speed: -0.02 },
  { slug: 'ppr-infra', src: '/works/ppr-infra/ppr-logo.jpg', label: 'PPR Branding', width: 4800, height: 6000, place: 'lg:col-start-4 lg:col-span-3 lg:-mt-10', span: 1, speed: 0.03 },
];

function CollageTile({ tile, index }: { tile: Tile; index: number }) {
  // Numbered by the project the image belongs to — the same number it has in
  // Selected Works and the archive — never by its position in the collage.
  const project = projectBySlug(tile.slug);
  // Parallax on the outer wrapper, the reveal's clip on the frame inside it —
  // one transform writer per element.
  const driftRef = useParallax<HTMLDivElement>({ speed: tile.speed, max: 60 });
  const frameRef = useImageReveal<HTMLDivElement>({
    style: index % 2 ? 'down' : 'up',
    amount: 0.15,
  });

  return (
    <figure className={`${tile.span === 2 ? 'col-span-2' : 'col-span-1'} ${tile.place}`}>
      <div ref={driftRef}>
        <Link
          href={`/works/${tile.slug}`}
          data-shared-link={tile.slug}
          data-cursor-label="Explore"
          aria-label={`${tile.label} — open project ${project?.number ?? ''}, ${project?.title ?? ''}`}
          className="group block rounded-[10px] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-4 focus-visible:ring-offset-ink"
        >
          <div
            ref={frameRef}
            data-motion="pending"
            data-shared-key={tile.slug}
            className="relative overflow-hidden rounded-[10px] bg-graphite"
            style={{ aspectRatio: `${tile.width} / ${tile.height}` }}
          >
            <div data-reveal-inner className="absolute inset-0">
              <Image
                src={tile.src}
                alt={tile.label}
                fill
                sizes={tile.span === 2 ? '(max-width: 1024px) 92vw, 45vw' : '(max-width: 1024px) 46vw, 25vw'}
                className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
              />
            </div>
          </div>
          <figcaption className="mt-3 flex items-baseline justify-between text-xs uppercase tracking-[0.28em] text-white/55 transition-colors duration-500 group-hover:text-white/80">
            <span>{tile.label}</span>
            <span className="tabular-nums">{project ? `${project.number} · ${project.title}` : ''}</span>
          </figcaption>
        </Link>
      </div>
    </figure>
  );
}

/**
 * Visual Snapshot, as an editorial collage.
 *
 * Mixed sizes and orientations on an off-grid composition, each piece drifting
 * at a slightly different rate as the page scrolls — close enough to 1:1 that
 * it registers as depth between the pieces, never as movement.
 */
export default function Collage() {
  return (
    <section className="section-shell">
      <div className="page-shell">
        <SectionIntro kicker="Work Samples">A visual snapshot across every discipline.</SectionIntro>
        <div className="mt-14 grid grid-cols-2 items-start gap-x-4 gap-y-10 lg:mt-20 lg:grid-cols-12 lg:gap-x-6 lg:gap-y-16">
          {TILES.map((tile, i) => (
            <CollageTile key={tile.src} tile={tile} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
