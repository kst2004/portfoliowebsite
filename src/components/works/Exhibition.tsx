'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { animate, createAnimatable, stagger as animeStagger, utils } from 'animejs';
import type { AnimatableObject } from 'animejs';
import {
  projectHref,
  projectTotal,
  selectedCount as projectCount,
  selectedProjects as projects,
  type SelectedProject as Project,
} from '../../data/projects';
import StatusChip from '../StatusChip';
import { presentationFor } from '../../data/presentation';
import ProjectVisual from './ProjectVisual';
import {
  allowsRichMotion,
  duration as D,
  ease as E,
  exhibition as X,
  onIntroComplete,
  onReveal,
  prepareImageReveal,
  scrollTarget,
  scrollToY,
  subscribeMeasure,
  subscribeScroll,
  useIsoLayoutEffect,
} from '../../motion';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * One exhibited project.
 *
 * Every project uses the same frame — media, then number, title, category and
 * year, description, "View project ↗" — while the artwork inside the frame is
 * composed to suit its material (see data/presentation).
 *
 * Only the centred project is fully present. The others are held back — smaller,
 * dimmer, softly blurred, their captions gone — so there is never a question of
 * which project is being looked at. The blur is a class toggled when the centre
 * changes, not a per-frame filter: one transition on two cards, not six blurred
 * layers re-rasterised on every scroll frame.
 *
 * Hover lean (a few px, at most a degree) lives on an inner surface: the outer
 * article is scaled by the gallery every frame, and one element cannot have two
 * transform writers.
 */
function ExhibitionCard({
  project,
  active,
  onFocusCard,
}: {
  project: Project;
  active: boolean;
  onFocusCard: (i: number) => void;
}) {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const presentation = presentationFor(project.slug);

  useEffect(() => {
    const surface = surfaceRef.current;
    if (!surface || !allowsRichMotion()) return;

    const lean: AnimatableObject = createAnimatable(surface, {
      x: { duration: 700, ease: E.track },
      y: { duration: 700, ease: E.track },
      rotateX: { duration: 700, ease: E.track },
      rotateY: { duration: 700, ease: E.track },
    });

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const rect = surface.getBoundingClientRect();
      const nx = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      const ny = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
      lean.x(nx * X.hoverShift);
      lean.y(ny * X.hoverShift * 0.6);
      lean.rotateY(nx * X.hoverTilt);
      lean.rotateX(-ny * X.hoverTilt);
    };
    const onLeave = () => {
      lean.x(0, 900, E.out);
      lean.y(0, 900, E.out);
      lean.rotateX(0, 900, E.out);
      lean.rotateY(0, 900, E.out);
    };

    surface.addEventListener('pointermove', onMove);
    surface.addEventListener('pointerleave', onLeave);
    return () => {
      surface.removeEventListener('pointermove', onMove);
      surface.removeEventListener('pointerleave', onLeave);
      lean.revert();
      surface.style.transform = '';
    };
  }, []);

  return (
    <article
      data-ex-card
      className={`ex-card relative shrink-0${active ? '' : ' is-inactive'}`}
      style={{ width: `${X.cardWidth * 100}vw`, perspective: '1600px' }}
    >
      <div ref={surfaceRef}>
        <Link
          href={projectHref(project)}
          data-hover-root
          data-shared-link={project.slug}
          data-cursor-label="View ↗"
          aria-label={`${project.number} of ${projectTotal}: ${project.title}, ${project.category}, ${project.year} — view project`}
          onFocus={() => onFocusCard(project.position)}
          className="block rounded-[14px] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-4 focus-visible:ring-offset-ink"
          draggable={false}
        >
          <div
            data-ex-media
            data-shared-key={project.slug}
            className="ex-media relative w-full overflow-hidden rounded-[14px] outline outline-1 -outline-offset-1 outline-white/[0.06]"
            style={{ height: 'min(64vh, calc(100vh - 290px))', background: presentation.tone }}
          >
            <ProjectVisual presentation={presentation} priority={project.position === 0} />
            {/* Hover veil — faint, and only on hover. The artwork is never
                dimmed at rest. */}
            <div className="ex-veil pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
          </div>

          {/* Two layers, two writers: the gallery fades the outer one by
              distance from centre every frame; the entrance animates the
              caption inside it once. */}
          <div data-ex-fade>
            <div data-ex-caption className="mt-5 flex items-end justify-between gap-10">
              <div className="min-w-0">
                <p className="text-xs tabular-nums uppercase tracking-[0.3em] text-white/55">
                  {project.number} / {projectTotal}
                </p>
                <h3 className="ex-title mt-2 font-heading text-[clamp(1.7rem,2.6vw,2.7rem)] font-semibold leading-[1] tracking-tight text-white">
                  {project.title}
                </h3>
                <p className="mt-2 text-xs uppercase tracking-[0.24em] text-white/60">
                  {project.category} · {project.year}
                </p>
                <StatusChip status={project.status} note={project.statusNote} className="mt-3" />
              </div>

              <p className="hidden max-w-sm text-[13px] leading-6 text-white/50 xl:line-clamp-3">
                {project.description}
              </p>

              <span className="flex shrink-0 items-center gap-2 pb-1 text-xs font-medium uppercase tracking-[0.26em] text-white">
                <span className="mt-underline">View project</span>
                <span aria-hidden="true" className="mt-arrow mt-arrow--diagonal">
                  ↗
                </span>
              </span>
            </div>
          </div>
        </Link>
      </div>
    </article>
  );
}

/**
 * Selected Works on desktop: a pinned exhibition with one dominant project.
 *
 * Vertical scroll is the primary control — the section pins, scroll distance is
 * converted into horizontal travel, and the section releases after the last
 * project. Dragging (with momentum), a horizontal trackpad swipe, the arrow
 * keys, the progress dots and tabbing onto a card are all alternative ways of
 * moving that same scroll position, so the gallery can never disagree with the
 * page about where it is, and back/forward restore it exactly.
 *
 * While the gallery is pinned and being scrolled forward, the site navigation
 * steps out of the way (it returns the moment the visitor scrolls back up or
 * focuses it) — the artwork gets the whole top of the screen.
 *
 * When scrolling stops the gallery settles on the nearest project: an
 * exhibition is looked at one piece at a time.
 */
export default function Exhibition() {
  const [active, setActive] = useState(0);

  const outerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);

  const geometry = useRef({ top: 0, segment: 1, step: 1, total: 0, vh: 0 });
  const indexRef = useRef(0);

  const goTo = useCallback((i: number) => {
    const g = geometry.current;
    scrollToY(g.top + g.segment * (clamp(i, 0, projectCount - 1) + X.leadIn) + 1, {
      duration: X.settleDuration,
    });
  }, []);

  useIsoLayoutEffect(() => {
    const outer = outerRef.current;
    const stage = stageRef.current;
    const track = trackRef.current;
    const counter = counterRef.current;
    const fill = fillRef.current;
    if (!outer || !stage || !track || !counter || !fill) return;

    const root = document.documentElement;
    const cards = Array.from(track.querySelectorAll<HTMLElement>('[data-ex-card]'));
    const captions = cards.map((c) => c.querySelector<HTMLElement>('[data-ex-caption]')!).filter(Boolean);
    const fades = cards.map((c) => c.querySelector<HTMLElement>('[data-ex-fade]'));
    const chrome = Array.from(stage.querySelectorAll<HTMLElement>('[data-ex-chrome]'));

    // ── Staged hidden until the section is reached ─────────────────────────
    utils.set(track, { opacity: 0 });
    utils.set(chrome, { opacity: 0, y: 16 });
    utils.set(captions, { opacity: 0, y: 20 });
    stage.dataset.motion = 'ready';

    const g = geometry.current;
    let progress = 0;
    let lastProgress = -1;
    let revealed = false;
    let settleTimer = 0;
    let dragging = false;
    let suppressClick = false;
    let receded = false;
    const lastScale: number[] = cards.map(() => -1);
    const reveals: { revert: () => void }[] = [];

    const setRecede = (next: boolean) => {
      if (next === receded) return;
      receded = next;
      if (next) root.dataset.navRecede = 'true';
      else delete root.dataset.navRecede;
    };

    // ── Geometry ──────────────────────────────────────────────────────────
    const measure = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      g.vh = vh;
      g.segment = vh * X.segment;
      g.step = (X.cardWidth + X.gap) * vw;
      g.total = vh + g.segment * (projectCount - 1 + X.leadIn + X.tail);
      if (Math.abs(outer.offsetHeight - g.total) > 1) outer.style.height = `${g.total}px`;
      g.top = outer.getBoundingClientRect().top + window.scrollY;
      lastProgress = -1;
    };

    const isPinned = () => {
      const rect = outer.getBoundingClientRect();
      return rect.top <= 1 && rect.bottom >= window.innerHeight - 1;
    };

    // ── Painting ──────────────────────────────────────────────────────────
    const paint = (p: number) => {
      track.style.transform = `translate3d(${(-p * g.step).toFixed(2)}px, 0, 0)`;

      cards.forEach((card, i) => {
        const d = Math.min(1, Math.abs(i - p));
        const scale = 1 - (1 - X.recedeScale) * d;
        if (Math.abs(scale - lastScale[i]) < 0.0004) return;
        lastScale[i] = scale;
        card.style.transform = `scale(${scale.toFixed(4)})`;
        card.style.opacity = (1 - (1 - X.recedeOpacity) * d).toFixed(3);
        // Neighbours keep a glimpse of their image but lose their caption — a
        // title clipped at the screen edge is noise, not a preview.
        const fade = fades[i];
        if (fade) fade.style.opacity = Math.max(0, 1 - d * 1.6).toFixed(3);
      });

      fill.style.transform = `scaleX(${(p / (projectCount - 1)).toFixed(4)})`;
    };

    const setIndex = (next: number) => {
      if (next === indexRef.current) return;
      indexRef.current = next;
      setActive(next);
      if (revealed) animate(counter, { y: `${-next}em`, duration: D.slow, ease: E.out });
      else utils.set(counter, { y: `${-next}em` });
    };

    const onFrame = ({ y, dy }: { y: number; dy: number }) => {
      const raw = (y - g.top) / g.segment - X.leadIn;
      progress = clamp(raw, 0, projectCount - 1);

      if (Math.abs(progress - lastProgress) >= 0.0005) {
        lastProgress = progress;
        paint(progress);
        setIndex(Math.round(progress));
      }

      // Navigation steps aside while the gallery is pinned and moving forward,
      // and comes straight back on any upward scroll or outside the section.
      const pinned = y >= g.top - 2 && y <= g.top + g.total - g.vh + 2;
      if (!pinned) setRecede(false);
      else if (dy > 1) setRecede(true);
      else if (dy < -1) setRecede(false);

      window.clearTimeout(settleTimer);
      if (dragging || raw < -0.02 || raw > projectCount - 1 + 0.02) return;
      settleTimer = window.setTimeout(() => {
        const target = Math.round(progress);
        if (!dragging && Math.abs(progress - target) > 0.01) goTo(target);
      }, X.settleDelay);
    };

    const stopMeasure = subscribeMeasure(measure);
    const stopScroll = subscribeScroll(onFrame);

    // ── Keyboard ──────────────────────────────────────────────────────────
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (!isPinned()) return;
      const next = indexRef.current + (event.key === 'ArrowRight' ? 1 : -1);
      if (next < 0 || next > projectCount - 1) return;
      event.preventDefault();
      goTo(next);
    };

    // ── Horizontal wheel / trackpad swipe ─────────────────────────────────
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      if (!isPinned()) return;
      event.preventDefault();
      scrollToY(scrollTarget() + event.deltaX * (g.segment / g.step), { immediate: true });
    };

    // ── Drag, with momentum ───────────────────────────────────────────────
    let startX = 0;
    let startScroll = 0;
    let lastX = 0;
    let lastT = 0;
    let velocity = 0;
    let moved = false;

    const onMove = (event: PointerEvent) => {
      const dx = event.clientX - startX;
      if (!moved && Math.abs(dx) > 6) {
        moved = true;
        stage.classList.add('is-dragging');
      }
      if (!moved) return;
      const now = performance.now();
      // Smoothed so a single jittery sample at release cannot fling the gallery.
      velocity = velocity * 0.6 + ((event.clientX - lastX) / Math.max(1, now - lastT)) * 0.4;
      lastX = event.clientX;
      lastT = now;
      scrollToY(startScroll - dx * (g.segment / g.step), { immediate: true });
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      dragging = false;
      stage.classList.remove('is-dragging');
      if (!moved) return;
      suppressClick = true;
      window.setTimeout(() => {
        suppressClick = false;
      }, 60);
      const projected = progress - (velocity * 260) / g.step;
      goTo(Math.round(clamp(projected, 0, projectCount - 1)));
    };

    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.button !== 0 || !isPinned()) return;
      event.preventDefault();
      dragging = true;
      moved = false;
      startX = lastX = event.clientX;
      lastT = performance.now();
      velocity = 0;
      startScroll = scrollTarget();
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    };

    // Window capture runs before the document-level listener that performs
    // page transitions, so the click that ends a drag never navigates.
    const onClickCapture = (event: MouseEvent) => {
      if (!suppressClick) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };

    window.addEventListener('keydown', onKey);
    window.addEventListener('click', onClickCapture, true);
    stage.addEventListener('wheel', onWheel, { passive: false });
    stage.addEventListener('pointerdown', onDown);

    // ── Entrance ──────────────────────────────────────────────────────────
    let stopObserving: (() => void) | null = null;
    const stopWaiting = onIntroComplete(() => {
      stopObserving = onReveal(
        stage,
        () => {
          revealed = true;
          const centre = indexRef.current;
          cards.forEach((card, i) => {
            if (Math.abs(i - centre) > 1) return;
            const reveal = prepareImageReveal(card.querySelector<HTMLElement>('[data-ex-media]'), {
              style: 'up',
              duration: 700,
              scaleFrom: 1.03,
            });
            reveals.push(reveal);
            reveal.play(i === centre ? 0 : 140);
          });
          utils.set(track, { opacity: 1 });
          utils.set(counter, { y: `${-centre}em` });
          animate(chrome, { opacity: 1, y: 0, duration: D.base, ease: E.out, delay: animeStagger(110) });
          animate(captions, {
            opacity: 1,
            y: 0,
            duration: D.base,
            ease: E.out,
            delay: animeStagger(50, { start: 260 }),
          });
        },
        { amount: 0.3 },
      );
    });

    return () => {
      stopWaiting();
      stopObserving?.();
      stopScroll();
      stopMeasure();
      setRecede(false);
      window.clearTimeout(settleTimer);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('click', onClickCapture, true);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      stage.removeEventListener('wheel', onWheel);
      stage.removeEventListener('pointerdown', onDown);
      reveals.forEach((r) => r.revert());
      utils.remove([track, counter, ...chrome, ...captions]);
      outer.style.height = '';
      track.style.transform = '';
      cards.forEach((card) => {
        card.style.transform = '';
        card.style.opacity = '';
      });
      fades.forEach((fade) => {
        if (fade) fade.style.opacity = '';
      });
    };
  }, [goTo]);

  const onFocusCard = useCallback(
    (i: number) => {
      if (i !== indexRef.current) goTo(i);
    },
    [goTo],
  );

  const current = projects[active];

  return (
    <div ref={outerRef} style={{ height: `${projectCount * 100}vh` }}>
      <div
        ref={stageRef}
        data-motion="pending"
        className="ex-stage sticky top-0 flex h-screen flex-col overflow-hidden"
      >
        {/* Small chrome row — present, but never louder than the work. */}
        <div className="page-shell flex shrink-0 items-end justify-between pb-5 pt-12">
          <div data-ex-chrome className="flex items-end gap-3">
            <span
              aria-hidden="true"
              className="relative inline-block h-[1em] overflow-hidden font-heading text-[clamp(2.6rem,4vw,4.2rem)] font-semibold leading-none tabular-nums text-white"
            >
              <span ref={counterRef} className="block">
                {projects.map((p) => (
                  <span key={p.slug} className="block h-[1em]">
                    {p.number}
                  </span>
                ))}
              </span>
            </span>
            <span className="pb-1.5 text-xs tabular-nums tracking-[0.2em] text-white/55">/ {projectTotal}</span>
            <span className="sr-only" aria-live="polite">
              Project {current.number} of {projectTotal}: {current.title}
            </span>
          </div>

          <div data-ex-chrome className="flex items-center gap-6">
            <div
              className="relative flex items-center gap-[clamp(1.2rem,2.2vw,2rem)]"
              role="group"
              aria-label="Choose a project"
            >
              <span aria-hidden="true" className="absolute left-[4px] right-[4px] top-1/2 h-px bg-white/15" />
              <span
                ref={fillRef}
                aria-hidden="true"
                className="absolute left-[4px] right-[4px] top-1/2 h-px origin-left bg-white/80"
                style={{ transform: 'scaleX(0)' }}
              />
              {projects.map((p) => (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => goTo(p.position)}
                  data-cursor="nav"
                  aria-label={`Show project ${p.number}: ${p.title}`}
                  aria-current={p.position === active ? 'true' : undefined}
                  className={`relative z-10 h-2 w-2 rounded-full border transition-colors duration-500 before:absolute before:-inset-4 before:content-[''] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${
                    p.position <= active ? 'border-white bg-white' : 'border-white/40 bg-ink'
                  }`}
                />
              ))}
            </div>
            <span className="hidden text-xs uppercase tracking-[0.3em] text-white/55 xl:block">
              Scroll · Drag · ← →
            </span>
          </div>
        </div>

        <div className="relative min-h-0 flex-1">
          <div
            ref={trackRef}
            className="absolute inset-y-0 left-0 flex items-center"
            style={{
              paddingLeft: `${((1 - X.cardWidth) / 2) * 100}vw`,
              columnGap: `${X.gap * 100}vw`,
              willChange: 'transform',
            }}
          >
            {projects.map((p) => (
              <ExhibitionCard key={p.slug} project={p} active={p.position === active} onFocusCard={onFocusCard} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
