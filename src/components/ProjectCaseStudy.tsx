'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import Reveal from './Reveal';
import Lightbox from './Lightbox';
import FilmPlayer from './FilmPlayer';
import ProjectVisual from './works/ProjectVisual';
import { nextProject, projectBySlug, projectHref, projectTotal } from '../data/projects';
import StatusChip from './StatusChip';
import { mediaSize, presentationFor, storyFor } from '../data/presentation';
import { filmFor } from '../data/films';
import {
  isSharedArrival,
  parallax as P,
  prefersReducedMotion,
  subscribeMeasure,
  subscribeScroll,
  useImageReveal,
  useIsoLayoutEffect,
  useParallax,
  useTextReveal,
} from '../motion';

type GalleryItem = string | { src: string; playbackRate?: number };

type CaseStudyProject = {
  slug: string;
  title: string;
  category: string;
  year: string;
  tools: string[];
  heroImage: string;
  overview: string;
  creativeDirection: string;
  designGoals: string[];
  visualIdentity: string;
  gallery: GalleryItem[];
  process: { title: string; description: string }[];
  outcome: string;
  industry?: string;
  location?: string;
  role?: string;
  services?: string[];
  deliverables?: string[];
};

const pad = (n: number) => String(n).padStart(2, '0');
const srcOf = (item: GalleryItem) => (typeof item === 'string' ? item : item.src);

/** Sentences, in order, with their punctuation. */
function sentences(text: string): string[] {
  return (text.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g) ?? [text]).map((s) => s.trim()).filter(Boolean);
}

/** Short paragraphs of at most two sentences each. */
function inPairs(list: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < list.length; i += 2) out.push(list.slice(i, i + 2).join(' '));
  return out;
}

/**
 * A statement, then the detail beneath it.
 *
 * The case-study copy is used verbatim. Only its presentation changes: the
 * first sentence is set large, as the claim a skimming reader takes away; the
 * rest is broken into short paragraphs of two sentences at reading size, so no
 * chapter ever presents a wall of text.
 */
export function Lead({ text }: { text: string }) {
  const [lead, ...rest] = sentences(text);
  const paragraphs = inPairs(rest);

  const ref = useTextReveal<HTMLParagraphElement>({
    unit: 'lines',
    mask: true,
    distance: 32,
    stagger: 80,
    blur: false,
  });

  return (
    <div className="max-w-4xl">
      <p
        ref={ref}
        data-motion="pending"
        className="font-heading text-[clamp(1.6rem,2.8vw,2.6rem)] leading-[1.22] tracking-tight text-white"
      >
        {lead}
      </p>
      {paragraphs.length > 0 && (
        <Reveal stagger y={30} blur={false} delay={0.15} className="mt-8 max-w-2xl space-y-5">
          {paragraphs.map((p) => (
            <p key={p} className="text-base leading-8 text-white/65">
              {p}
            </p>
          ))}
        </Reveal>
      )}
    </div>
  );
}

/** One numbered chapter, its label holding a narrow column while the chapter
 *  scrolls past so the reader always knows which part of the story they are in. */
export function Chapter({
  n,
  title,
  wide = false,
  children,
}: {
  n: string;
  title: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <section className="border-t border-white/10 py-20 sm:py-24 lg:py-28">
      <div className={`page-shell grid gap-10 ${wide ? '' : 'lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16'}`}>
        <Reveal y={16} blur={false}>
          <div className={wide ? 'flex items-baseline gap-5' : 'lg:sticky lg:top-28'}>
            <p className="font-heading text-sm tabular-nums text-white/40">{n}</p>
            <h2 className="mt-2 text-xs font-medium uppercase tracking-[0.3em] text-white">{title}</h2>
          </div>
        </Reveal>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}

function StoryVideo({ src, playbackRate = 1 }: { src: string; playbackRate?: number }) {
  const ref = useRef<HTMLVideoElement>(null);

  // Plays only while on screen, and never on its own under Reduce Motion.
  useEffect(() => {
    const video = ref.current;
    if (!video || prefersReducedMotion()) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.playbackRate = playbackRate;
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [playbackRate]);

  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
      className="absolute inset-0 h-full w-full object-cover"
    >
      {/* `#t=0.1` asks for a real frame before playback, so an unplayed clip
          shows its opening image instead of a black rectangle. */}
      <source src={`${src}#t=0.1`} type="video/mp4" />
    </video>
  );
}

/** A piece of work at its own proportions — never cropped, never stretched,
 *  capped at the viewport height with its width shrinking to match. */
function Media({
  item,
  index,
  title,
  lift,
  maxWidth = '100%',
  sizes,
  onOpen,
}: {
  item: GalleryItem;
  index: number;
  title: string;
  lift?: string;
  maxWidth?: string;
  sizes: string;
  onOpen: (index: number) => void;
}) {
  const src = srcOf(item);
  const isVideo = typeof item !== 'string';
  const size = mediaSize[src] ?? { width: 4, height: 5 };
  const aspect = size.width / size.height;
  const frameRef = useImageReveal<HTMLDivElement>({ style: 'up', duration: 700 });

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`${title} — open ${isVideo ? 'motion piece' : 'image'} ${index + 1} in the viewer`}
      data-cursor-label="Explore"
      onClick={() => onOpen(index)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onOpen(index);
        }
      }}
      className="group mx-auto block cursor-pointer rounded-[14px] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-4 focus-visible:ring-offset-ink"
      style={{ width: `min(${maxWidth}, calc(88vh * ${aspect.toFixed(4)}))` }}
    >
      <div
        ref={frameRef}
        data-motion="pending"
        className="relative overflow-hidden rounded-[14px] bg-graphite"
        style={{ aspectRatio: `${size.width} / ${size.height}` }}
      >
        <div data-reveal-inner className="absolute inset-0" style={{ filter: lift }}>
          {isVideo ? (
            <StoryVideo src={src} playbackRate={item.playbackRate} />
          ) : (
            <Image
              src={src}
              alt={`${title} — project image ${index + 1}`}
              fill
              sizes={sizes}
              className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
            />
          )}
        </div>
      </div>
    </div>
  );
}

/** A full-width image between chapters — the story's visual beat. Drifts a
 *  little slower than the page. */
function WideInterlude(props: Omit<Parameters<typeof Media>[0], 'sizes' | 'maxWidth'>) {
  const driftRef = useParallax<HTMLDivElement>({ speed: P.front, max: 36 });
  return (
    <div className="page-shell py-6 lg:py-10">
      <div ref={driftRef}>
        <Media {...props} sizes="(max-width: 768px) 92vw, 90vw" />
      </div>
    </div>
  );
}

/** A detail — smaller, set off-centre, so the rhythm is not a stack of
 *  identical full-width blocks. */
function DetailInterlude(props: Omit<Parameters<typeof Media>[0], 'sizes' | 'maxWidth'>) {
  const driftRef = useParallax<HTMLDivElement>({ speed: -P.front, max: 36 });
  return (
    <div className="page-shell py-6 lg:py-10">
      <div ref={driftRef} className="lg:ml-auto lg:w-[52%]">
        <Media {...props} sizes="(max-width: 1024px) 92vw, 48vw" />
      </div>
    </div>
  );
}

/**
 * The next project, arriving as the reader reaches the end of this one: the
 * title rises into place, the image opens and grows toward full size the closer
 * it comes, and clicking carries straight into it.
 */
export function NextProject({ slug }: { slug: string }) {
  const next = nextProject(slug);
  const presentation = presentationFor(next.slug);
  const sectionRef = useRef<HTMLElement>(null);
  const scaleRef = useRef<HTMLDivElement>(null);

  const titleRef = useTextReveal<HTMLHeadingElement>({
    unit: 'lines',
    mask: true,
    distance: 40,
    blur: false,
  });
  const frameRef = useImageReveal<HTMLDivElement>({ style: 'up', duration: 700, amount: 0.1 });
  const driftRef = useParallax<HTMLDivElement>({ speed: P.front, max: 30 });

  // Scale tracks the approach: small as the section enters from below, full
  // size by the time it is most of the way up the screen.
  useIsoLayoutEffect(() => {
    const section = sectionRef.current;
    const scaler = scaleRef.current;
    if (!section || !scaler || prefersReducedMotion()) return;

    let top = 0;
    let vh = 0;
    const stopMeasure = subscribeMeasure(() => {
      top = section.getBoundingClientRect().top + window.scrollY;
      vh = window.innerHeight;
    });
    const stopScroll = subscribeScroll(({ y }) => {
      const t = Math.min(1, Math.max(0, (y + vh - top) / (vh * 0.9)));
      scaler.style.transform = `scale(${(0.86 + 0.14 * t).toFixed(4)})`;
    });

    return () => {
      stopScroll();
      stopMeasure();
      scaler.style.transform = '';
    };
  }, []);

  return (
    <section ref={sectionRef} className="border-t border-white/10 py-20 sm:py-24 lg:py-32">
      <div className="page-shell">
        <Link
          href={projectHref(next)}
          data-shared-link={next.slug}
          data-hover-root
          data-cursor-label="View ↗"
          className="group block rounded-[14px] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-8 focus-visible:ring-offset-ink"
        >
          <div className="flex items-baseline justify-between text-xs uppercase tracking-[0.3em] text-white/55">
            <span>Next project</span>
            <span className="tabular-nums">
              {next.number} / {projectTotal}
            </span>
          </div>
          <h2
            ref={titleRef}
            data-motion="pending"
            className="mt-6 font-heading text-[clamp(2.4rem,5.6vw,5.6rem)] font-semibold leading-[0.95] tracking-tight text-white transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-2"
          >
            {next.title}
          </h2>
          <p className="mt-3 text-xs uppercase tracking-[0.24em] text-white/60">
            {next.category} · {next.year}
          </p>

          <div ref={driftRef} className="mt-10 lg:mt-14">
            <div ref={scaleRef} className="origin-top">
              <div
                ref={frameRef}
                data-motion="pending"
                data-shared-key={next.slug}
                className="relative aspect-[4/5] overflow-hidden rounded-[14px] outline outline-1 -outline-offset-1 outline-white/[0.06] sm:aspect-[16/9]"
                style={{ background: presentation.tone }}
              >
                <ProjectVisual presentation={presentation} />
              </div>
            </div>
          </div>
        </Link>
      </div>
    </section>
  );
}

/**
 * A case study as a visual story.
 *
 * Six chapters — problem, thinking, exploration, system, final, outcome — filled
 * from the existing fields verbatim, with images placed *between* them rather
 * than saved for the end: text, a large image, text, a detail, the final work,
 * the outcome. The reader never meets two walls of text in a row.
 */
export default function ProjectCaseStudy({ project }: { project: CaseStudyProject }) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const presentation = presentationFor(project.slug);
  const meta = projectBySlug(project.slug);
  const lift = presentation?.lift;
  const film = filmFor(project.slug);

  // Which gallery pieces punctuate the story, and which are saved for the Final.
  const story = storyFor(project.slug);
  const indexOfSrc = (src?: string) => (src ? project.gallery.findIndex((item) => srcOf(item) === src) : -1);
  const wideIndex = indexOfSrc(story.wide);
  const detailIndex = indexOfSrc(story.detail);
  const finals = project.gallery
    .map((item, index) => ({ item, index }))
    .filter(({ item, index }) => srcOf(item) !== project.heroImage && index !== wideIndex && index !== detailIndex);

  const shared = typeof window !== 'undefined' && isSharedArrival(project.slug);
  const heroFrameRef = useImageReveal<HTMLDivElement>({
    trigger: 'intro',
    style: 'up',
    duration: 1000,
    skip: shared,
  });
  const heroParallaxRef = useParallax<HTMLDivElement>({ speed: P.mid, max: 40 });
  const titleRef = useTextReveal<HTMLHeadingElement>({
    trigger: 'intro',
    unit: 'lines',
    mask: true,
    distance: 40,
    stagger: 90,
    blur: false,
    delay: shared ? 520 : 260,
  });

  const system: [string, ReactNode][] = [
    ['Role', project.role],
    ['Industry', project.industry],
    ['Location', project.location],
    ['Tools', project.tools.join(', ')],
  ];

  const open = (index: number) => setLightboxIndex(index);

  return (
    <div className="page-ground relative min-h-screen text-white">
      <main id="main-content" className="overflow-x-clip">
        {/* ── Hero ─────────────────────────────────────────────────────── */}
        <section className="pt-24 sm:pt-28">
          <div className="page-shell">
            <div className="mb-6 flex items-center justify-between text-xs uppercase tracking-[0.3em] text-white/55">
              <Link href="/#works" className="mt-underline inline-flex min-h-11 items-center transition-colors hover:text-white">
                ← Back to home
              </Link>
              <Link href="/works" className="mt-underline inline-flex min-h-11 items-center transition-colors hover:text-white">
                All works
              </Link>
            </div>

            {/* No darkening overlay: the title sits below the image, so the
                artwork is shown exactly as delivered. */}
            <div
              ref={heroFrameRef}
              data-motion="pending"
              data-shared-target={project.slug}
              className="relative h-[58vh] min-h-[380px] overflow-hidden rounded-[20px] sm:h-[72vh]"
              style={{ background: presentation?.tone ?? '#131313' }}
            >
              <div data-reveal-inner className="absolute inset-0">
                <div ref={heroParallaxRef} className="absolute inset-x-0 -top-[7%] h-[114%]" style={{ filter: lift }}>
                  <Image src={project.heroImage} alt={project.title} fill priority sizes="100vw" className="object-cover" />
                </div>
              </div>
            </div>

            <div className="grid gap-10 pb-16 pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-16 lg:pb-24">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-white/60">
                  {meta ? `${meta.number} / ${projectTotal} · ` : ''}
                  {project.category} · {project.year}
                </p>
                <h1
                  ref={titleRef}
                  data-motion="pending"
                  className="mt-4 font-heading text-[clamp(2.6rem,7.4vw,7.4rem)] font-semibold uppercase leading-[0.88] tracking-[-0.02em] text-white"
                >
                  {project.title}
                </h1>
                {meta && <StatusChip status={meta.status} note={meta.statusNote} className="mt-6" />}
              </div>
              <Reveal y={20} blur={false} delay={0.4}>
                <dl className="grid grid-cols-2 gap-x-6 gap-y-5 text-[13px] lg:pt-8">
                  {project.industry && (
                    <div>
                      <dt className="text-xs uppercase tracking-[0.28em] text-white/55">Industry</dt>
                      <dd className="mt-1 text-white/80">{project.industry}</dd>
                    </div>
                  )}
                  {project.location && (
                    <div>
                      <dt className="text-xs uppercase tracking-[0.28em] text-white/55">Location</dt>
                      <dd className="mt-1 text-white/80">{project.location}</dd>
                    </div>
                  )}
                  {project.role && (
                    <div>
                      <dt className="text-xs uppercase tracking-[0.28em] text-white/55">Role</dt>
                      <dd className="mt-1 text-white/80">{project.role}</dd>
                    </div>
                  )}
                  {project.services && project.services.length > 0 && (
                    <div>
                      <dt className="text-xs uppercase tracking-[0.28em] text-white/55">Services</dt>
                      <dd className="mt-1 space-y-0.5 text-white/80">
                        {project.services.map((s) => (
                          <p key={s}>{s}</p>
                        ))}
                      </dd>
                    </div>
                  )}
                </dl>
              </Reveal>
            </div>
          </div>
        </section>

        {/* TEXT */}
        <section className="border-t border-white/10 py-20 sm:py-24 lg:py-28">
          <div className="page-shell grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
            <Reveal y={16} blur={false}>
              <h2 className="text-xs font-medium uppercase tracking-[0.3em] text-white">Overview</h2>
            </Reveal>
            <Lead text={project.overview} />
          </div>
        </section>

        {/* FILM */}
        {film && (
          <section id="film" aria-label={`${project.title} film`} className="border-t border-white/10 py-20 sm:py-24 lg:py-28">
            <div className="page-shell">
              <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
                <Reveal y={16} blur={false}>
                  <h2 className="text-xs font-medium uppercase tracking-[0.3em] text-white">The Film</h2>
                </Reveal>
                <Reveal y={16} blur={false}>
                  <p className="max-w-2xl text-lg leading-relaxed text-white/70">{film.outline}</p>
                </Reveal>
              </div>
              <Reveal y={28} blur={false} className="mt-10 lg:mt-14">
                <FilmPlayer
                  title={`${project.title} — film`}
                  poster={film.poster}
                  hd={film.hd}
                  sd={film.sd}
                  length={film.length}
                  className="rounded-[14px]"
                />
              </Reveal>
              <p className="mt-5 text-sm text-white/55">
                {film.length} · with sound · made from {film.madeFrom ?? 'this project’s own renders, artwork and footage'}.
              </p>
            </div>
          </section>
        )}

        {/* LARGE IMAGE */}
        {wideIndex >= 0 && (
          <WideInterlude
            item={project.gallery[wideIndex]}
            index={wideIndex}
            title={project.title}
            lift={lift}
            onOpen={open}
          />
        )}

        {/* TEXT */}
        <Chapter n="01" title="The Problem">
          <Lead text={project.visualIdentity} />
        </Chapter>

        <Chapter n="02" title="The Thinking">
          <Lead text={project.creativeDirection} />
          <Reveal stagger y={24} blur={false} className="mt-14 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {project.designGoals.map((goal, i) => (
              <div key={goal} className="border-t border-white/10 pt-5">
                <p className="text-xs uppercase tabular-nums tracking-[0.28em] text-white/55">
                  Objective {pad(i + 1)}
                </p>
                <p className="mt-3 text-[15px] leading-7 text-white/75">{goal}</p>
              </div>
            ))}
          </Reveal>
        </Chapter>

        {/* DETAIL IMAGE */}
        {detailIndex >= 0 && (
          <DetailInterlude
            item={project.gallery[detailIndex]}
            index={detailIndex}
            title={project.title}
            lift={lift}
            onOpen={open}
          />
        )}

        <Chapter n="03" title="Exploration">
          <Reveal stagger x={20} y={12} blur={false} className="grid gap-x-10 gap-y-12 md:grid-cols-2">
            {project.process.map((step, i) => (
              <div key={step.title}>
                <p className="font-heading text-[2.4rem] font-semibold leading-none tabular-nums text-white/20">
                  {pad(i + 1)}
                </p>
                <h3 className="mt-4 font-heading text-xl font-medium tracking-tight text-white">{step.title}</h3>
                <div className="mt-3 max-w-md space-y-3 text-[15px] leading-7 text-white/60">
                  {inPairs(sentences(step.description)).map((para) => (
                    <p key={para}>{para}</p>
                  ))}
                </div>
              </div>
            ))}
          </Reveal>
        </Chapter>

        <Chapter n="04" title="The System">
          <Reveal stagger y={16} blur={false} className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {system
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <div key={label} className="border-t border-white/10 pt-5">
                  <p className="text-xs uppercase tracking-[0.28em] text-white/55">{label}</p>
                  <p className="mt-2 text-lg text-white/85">{value}</p>
                </div>
              ))}
          </Reveal>
          {project.deliverables && project.deliverables.length > 0 && (
            <Reveal y={24} blur={false} className="mt-14">
              <p className="text-xs uppercase tracking-[0.28em] text-white/55">Deliverables</p>
              <ul className="mt-5 grid gap-x-10 sm:grid-cols-2">
                {project.deliverables.map((d) => (
                  <li key={d} className="border-b border-white/[0.07] py-3 text-[15px] text-white/70">
                    {d}
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
        </Chapter>

        {/* LARGE IMAGE(S) */}
        {finals.length > 0 && (
          <Chapter n="05" title="The Final" wide>
            <div className="grid gap-6 md:grid-cols-2">
              {finals.map(({ item, index }) => {
                const size = mediaSize[srcOf(item)] ?? { width: 4, height: 5 };
                const landscape = size.width / size.height >= 1.25;
                // A lone portrait piece still gets the full width to itself.
                const full = landscape || finals.length === 1;
                return (
                  <div key={srcOf(item)} className={full ? 'md:col-span-2' : ''}>
                    <Media
                      item={item}
                      index={index}
                      title={project.title}
                      lift={lift}
                      sizes={full ? '(max-width: 768px) 92vw, 90vw' : '(max-width: 768px) 92vw, 45vw'}
                      onOpen={open}
                    />
                  </div>
                );
              })}
            </div>
          </Chapter>
        )}

        {/* TEXT */}
        <Chapter n="06" title="Outcome">
          <Lead text={project.outcome} />
        </Chapter>

        <NextProject slug={project.slug} />
      </main>

      {lightboxIndex !== null && (
        <Lightbox
          items={project.gallery}
          startIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          projectTitle={project.title}
        />
      )}
    </div>
  );
}
