'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import FilmSet from '../FilmSet';
import Lightbox from '../Lightbox';
import Reveal from '../Reveal';
import StatusChip from '../StatusChip';
import { Chapter, Lead, NextProject } from '../ProjectCaseStudy';
import { projectBySlug, projectTotal } from '../../data/projects';
import {
  architecture,
  asOf,
  challenges,
  facts,
  films,
  filmNote,
  gallery,
  guestJourney,
  implementation,
  intro,
  meta,
  problem,
  quality,
  scope,
  staffScreens,
  vision,
  workflow,
  workflowProof,
  type Screen,
} from '../../data/kadhambas';
import { isSharedArrival, useImageReveal, useTextReveal } from '../../motion';

const SLUG = 'kadhambas';
const pad = (n: number) => String(n).padStart(2, '0');

/** The application's own deep teal — the ground its screens were designed on. */
const TEAL = '#052c2c';

const label = 'text-xs uppercase tracking-[0.28em] text-white/55';
const focusRing =
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-4 focus-visible:ring-offset-ink';

/** A screen that opens in the viewer. A real button, so it is reachable and
 *  operable from the keyboard. */
function ScreenButton({
  screen,
  onOpen,
  sizes,
  className,
  children,
}: {
  screen: Screen;
  onOpen: (src: string) => void;
  sizes: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpen(screen.src)}
      data-cursor-label="Explore"
      aria-label={`${screen.alt} — open in the viewer`}
      className={`group block w-full ${focusRing} ${className ?? ''}`}
    >
      <Image
        src={screen.src}
        alt={screen.alt}
        width={screen.width}
        height={screen.height}
        sizes={sizes}
        className="h-auto w-full transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
      />
      {children}
    </button>
  );
}

/** A phone-shaped frame around a guest screen. */
function Phone({ screen, onOpen }: { screen: Screen; onOpen: (src: string) => void }) {
  const isCard = screen.width / screen.height > 0.6;
  return (
    <ScreenButton
      screen={screen}
      onOpen={onOpen}
      sizes="(max-width: 640px) 44vw, (max-width: 1024px) 30vw, 20vw"
      className={
        isCard
          ? 'overflow-hidden rounded-[14px] outline outline-1 -outline-offset-1 outline-white/10'
          : 'overflow-hidden rounded-[clamp(18px,2.4vw,30px)] border-[5px] border-[#0b1414] bg-[#0b1414] shadow-[0_24px_60px_rgba(0,0,0,0.45)] outline outline-1 outline-white/10 [&_img]:rounded-[clamp(13px,1.9vw,24px)]'
      }
    />
  );
}

/** Three clients, one API, one store, as
 *  markup, so it reflows on a phone and reads in a screen reader. */
function ArchitectureDiagram() {
  const box = 'rounded-[12px] border border-white/15 bg-white/[0.04] p-5';
  return (
    <div
      role="group"
      aria-label="System architecture: three client applications call one API, which stores to one database and pushes changes back over WebSockets"
      className="grid items-stretch gap-4 lg:grid-cols-[minmax(0,1fr)_3rem_minmax(0,1.05fr)_3rem_minmax(0,0.8fr)]"
    >
      <div className="space-y-4">
        <p className={label}>React · TypeScript · three apps</p>
        {architecture.clients.map((client) => (
          <div key={client.title} className={box}>
            <p className="font-heading text-lg font-medium text-white">{client.title}</p>
            <p className="mt-1 text-[13px] text-white/60">
              <span className="font-mono text-white/75">{client.path}</span> · {client.note}
            </p>
          </div>
        ))}
      </div>

      <div aria-hidden="true" className="flex items-center justify-center text-white/40 lg:pt-8">
        <span className="h-8 w-px bg-white/25 lg:h-px lg:w-full" />
      </div>

      <div className="flex flex-col">
        <p className={label}>Python</p>
        <div className={`${box} mt-4 flex-1 border-white/30 bg-white/[0.07]`}>
          <p className="font-heading text-[clamp(1.6rem,2.4vw,2.2rem)] font-semibold tracking-tight text-white">
            {architecture.api.title}
          </p>
          <p className="mt-1 text-[13px] text-white/60">{architecture.api.note}</p>
          <ul className="mt-5 space-y-2.5 border-t border-white/10 pt-5 text-[15px] text-white/80">
            {architecture.api.duties.map((duty) => (
              <li key={duty} className="flex items-center gap-3">
                <span aria-hidden="true" className="h-1 w-1 rounded-full bg-white/60" />
                {duty}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div aria-hidden="true" className="flex items-center justify-center text-white/40 lg:pt-8">
        <span className="h-8 w-px bg-white/25 lg:h-px lg:w-full" />
      </div>

      <div className="flex flex-col">
        <p className={label}>Data</p>
        <div className={`${box} mt-4 flex flex-1 flex-col justify-center`}>
          <p className="font-heading text-lg font-medium text-white">{architecture.store.title}</p>
          <p className="mt-1 text-[13px] leading-6 text-white/60">{architecture.store.note}</p>
        </div>
      </div>

      <p className="rounded-[12px] border border-dashed border-white/25 px-5 py-4 text-[15px] leading-7 text-white/75 lg:col-span-5">
        <span className="mr-3 font-mono text-xs uppercase tracking-[0.2em] text-white">Live</span>
        {architecture.channel}
      </p>
    </div>
  );
}

/**
 * Kadhamba's Kitchen — the case study.
 *
 * The same visual story as the client case studies (numbered chapters, a large
 * lead sentence, work placed between the text) with the sections a product
 * needs and a brand project does not: the film, the two sides of the interface,
 * the architecture, the live workflow, and a plain account of what is in
 * service, what is built and what is not.
 */
export default function KadhambasCaseStudy() {
  const [lightbox, setLightbox] = useState<number | null>(null);
  const project = projectBySlug(SLUG);
  const items = gallery.map((screen) => screen.src);
  const open = (src: string) => setLightbox(Math.max(0, items.indexOf(src)));

  const shared = typeof window !== 'undefined' && isSharedArrival(SLUG);
  const frameRef = useImageReveal<HTMLDivElement>({ trigger: 'intro', style: 'up', duration: 1000, skip: shared });
  const titleRef = useTextReveal<HTMLHeadingElement>({
    trigger: 'intro',
    unit: 'lines',
    mask: true,
    distance: 40,
    stagger: 90,
    blur: false,
    delay: shared ? 520 : 200,
  });

  return (
    <div className="page-ground relative min-h-screen text-white">
      <main id="main-content" className="overflow-x-clip">
        {/* ── Opening ──────────────────────────────────────────────────── */}
        <section className="pt-24 sm:pt-28">
          <div className="page-shell">
            <div className="mb-8 flex items-center justify-between text-xs uppercase tracking-[0.3em] text-white/60">
              <Link href="/#works" className="mt-underline inline-flex min-h-11 items-center transition-colors hover:text-white">
                ← Back to home
              </Link>
              <Link href="/works" className="mt-underline inline-flex min-h-11 items-center transition-colors hover:text-white">
                All works
              </Link>
            </div>

            <div className="grid gap-8 pb-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-end lg:gap-16 lg:pb-14">
              <div>
                <p className={label}>
                  {project ? `${project.number} / ${projectTotal} · ` : ''}
                  {project?.category} · {project?.year}
                </p>
                <h1
                  ref={titleRef}
                  data-motion="pending"
                  className="mt-4 font-heading text-[clamp(2.6rem,8.4vw,8.4rem)] font-semibold uppercase leading-[0.88] tracking-[-0.02em] text-white"
                >
                  Kadhamba&rsquo;s
                  <br />
                  Kitchen
                </h1>
              </div>
              <Reveal y={20} blur={false} delay={0.35}>
                <p className="font-heading text-[clamp(1.3rem,2vw,1.7rem)] leading-[1.25] tracking-tight text-white/85">
                  A restaurant with two kitchens and no system. I designed and built the one they
                  run on now, from the code on the table to the bill.
                </p>
                {project && <StatusChip status={project.status} note={project.statusNote} className="mt-5" />}
              </Reveal>
            </div>

            {/* The films are the opening image. Only posters load until one is played. */}
            <div id="film" ref={frameRef} data-motion="pending" className="relative scroll-mt-28">
              <div data-reveal-inner>
                <FilmSet films={films} note={filmNote} priority sharedTarget={SLUG} />
              </div>
            </div>

            <Reveal y={20} blur={false} className="pb-16 pt-12 lg:pb-24 lg:pt-16">
              <dl className="grid gap-x-8 gap-y-6 border-t border-white/10 pt-8 text-[15px] sm:grid-cols-2 lg:grid-cols-4">
                {meta.map((item) => (
                  <div key={item.label}>
                    <dt className={label}>{item.label}</dt>
                    <dd className="mt-2 leading-6 text-white/85">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </section>

        {/* ── Introduction ─────────────────────────────────────────────── */}
        <section className="border-t border-white/10 py-20 sm:py-24 lg:py-28">
          <div className="page-shell grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
            <Reveal y={16} blur={false}>
              <h2 className="text-xs font-medium uppercase tracking-[0.3em] text-white">Overview</h2>
            </Reveal>
            <div>
              <Lead text={intro} />
              <Reveal stagger y={24} blur={false} className="mt-14 grid grid-cols-2 gap-x-8 gap-y-10 lg:grid-cols-4">
                {facts.map((fact) => (
                  <div key={fact.label} className="border-t border-white/10 pt-5">
                    <p className="font-heading text-[clamp(2.6rem,5vw,4.4rem)] font-semibold leading-none tabular-nums tracking-tight text-white">
                      {fact.value}
                    </p>
                    <p className="mt-3 max-w-[16rem] text-[15px] leading-6 text-white/65">{fact.label}</p>
                  </div>
                ))}
              </Reveal>
            </div>
          </div>
        </section>

        <Chapter n="01" title="The Problem">
          <Lead text={[problem.lead, ...problem.body].join(' ')} />
          <Reveal stagger y={20} blur={false} className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {problem.handoffs.map((handoff, i) => (
              <div key={handoff.title} className="rounded-[12px] border border-white/12 bg-white/[0.03] p-5">
                <p className="text-xs tabular-nums text-white/55">Handoff {pad(i + 1)}</p>
                <p className="mt-3 font-heading text-lg font-medium text-white">{handoff.title}</p>
                <p className="mt-1 text-[13px] text-white/60">{handoff.note}</p>
              </div>
            ))}
          </Reveal>
        </Chapter>

        <Chapter n="02" title="The Vision">
          <Lead text={vision.lead} />
          <Reveal stagger y={24} blur={false} className="mt-14 grid gap-x-10 gap-y-8 md:grid-cols-3">
            {vision.principles.map((principle, i) => (
              <div key={principle.title} className="border-t border-white/10 pt-5">
                <p className="text-xs tabular-nums uppercase tracking-[0.28em] text-white/55">Principle {pad(i + 1)}</p>
                <h3 className="mt-3 font-heading text-xl font-medium tracking-tight text-white">{principle.title}</h3>
                <p className="mt-3 text-[15px] leading-7 text-white/70">{principle.note}</p>
              </div>
            ))}
          </Reveal>
        </Chapter>

        {/* ── The guest's side ─────────────────────────────────────────── */}
        <Chapter n="03" title="The Guest" wide>
          <div className="max-w-3xl">
            <Lead text="From the table to an order, on the phone a guest already has." />
          </div>
          <div
            className="mt-12 rounded-[20px] px-4 py-10 sm:px-8 lg:mt-16 lg:px-12 lg:py-16"
            style={{ background: `linear-gradient(180deg, ${TEAL} 0%, #041f1f 100%)` }}
          >
            <Reveal
              stagger
              y={28}
              blur={false}
              amount={0.04}
              className="grid grid-cols-2 gap-x-4 gap-y-12 sm:grid-cols-3 sm:gap-x-8 lg:grid-cols-4 lg:gap-x-10 lg:gap-y-16"
            >
              {guestJourney.map((step, i) => (
                <figure key={step.title} className="flex flex-col">
                  <div className="flex flex-1 items-end">
                    <Phone screen={step.screen} onOpen={open} />
                  </div>
                  <figcaption className="mt-5">
                    <p className="text-xs tabular-nums uppercase tracking-[0.24em] text-white/60">{pad(i + 1)}</p>
                    <h3 className="mt-2 font-heading text-lg font-medium tracking-tight text-white">{step.title}</h3>
                    <p className="mt-2 text-[14px] leading-6 text-white/70">{step.note}</p>
                  </figcaption>
                </figure>
              ))}
            </Reveal>
          </div>
        </Chapter>

        {/* ── The staff's side ─────────────────────────────────────────── */}
        <Chapter n="04" title="The Restaurant" wide>
          <div className="max-w-3xl">
            <Lead text="One screen for each job in the room, all reading the same order." />
          </div>
          <div className="mt-12 grid gap-x-8 gap-y-16 lg:mt-16 lg:grid-cols-2">
            {staffScreens.map((item, i) => (
              <Reveal key={item.kicker} y={28} blur={false} amount={0.1} className={i === 0 ? 'lg:col-span-2' : ''}>
                <figure>
                  <ScreenButton
                    screen={item.screen}
                    onOpen={open}
                    sizes={i === 0 ? '(max-width: 1440px) 94vw, 1330px' : '(max-width: 1024px) 94vw, 46vw'}
                    className="overflow-hidden rounded-[14px] outline outline-1 -outline-offset-1 outline-white/10"
                  />
                  <figcaption className="mt-5 grid gap-x-10 gap-y-2 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]">
                    <div>
                      <p className={label}>{item.kicker}</p>
                      <h3 className="mt-2 font-heading text-xl font-medium tracking-tight text-white">{item.title}</h3>
                    </div>
                    <p className="max-w-xl text-[15px] leading-7 text-white/70">{item.note}</p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </Chapter>

        <Chapter n="05" title="Architecture">
          <Lead text={architecture.lead} />
          <Reveal y={28} blur={false} className="mt-14">
            <ArchitectureDiagram />
          </Reveal>
        </Chapter>

        <Chapter n="06" title="Implementation">
          <div className="grid gap-x-12 gap-y-14 md:grid-cols-2">
            {implementation.map((side) => (
              <Reveal key={side.title} y={24} blur={false}>
                <h3 className="font-heading text-[clamp(1.6rem,2.4vw,2.2rem)] font-semibold tracking-tight text-white">
                  {side.title}
                </h3>
                <p className="mt-3 text-xs uppercase leading-6 tracking-[0.18em] text-white/60">
                  {side.stack.join(' · ')}
                </p>
                <ul className="mt-6">
                  {side.points.map((point) => (
                    <li key={point} className="border-t border-white/10 py-4 text-[15px] leading-7 text-white/75">
                      {point}
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
          <Reveal stagger y={20} blur={false} className="mt-14 grid grid-cols-2 gap-x-8 gap-y-8 lg:grid-cols-4">
            {quality.map((item) => (
              <div key={item.label} className="border-t border-white/10 pt-5">
                <p className="font-heading text-[2.4rem] font-semibold leading-none tabular-nums tracking-tight text-white">
                  {item.value}
                </p>
                <p className="mt-2 text-[15px] text-white/65">{item.label}</p>
              </div>
            ))}
          </Reveal>
          <p className="mt-6 text-[13px] text-white/55">Counted from the repository, {asOf}.</p>
        </Chapter>

        <Chapter n="07" title="One Order, Live">
          <Lead text="An order is placed once and then only ever updated. Every screen is a view of it." />
          <Reveal stagger x={20} y={12} blur={false} className="mt-14">
            {workflow.map((step, i) => (
              <div
                key={step.title}
                className="grid grid-cols-[3rem_minmax(0,1fr)] gap-x-4 gap-y-1 border-t border-white/10 py-6 last:border-b sm:grid-cols-[4rem_12rem_minmax(0,1fr)] sm:items-baseline"
              >
                <span className="font-heading text-[1.6rem] font-semibold leading-none tabular-nums text-white/30">
                  {pad(i + 1)}
                </span>
                <p className="text-xs uppercase tracking-[0.22em] text-white/60 max-sm:col-start-2">{step.actor}</p>
                <div className="max-sm:col-start-2">
                  <h3 className="font-heading text-xl font-medium tracking-tight text-white">{step.title}</h3>
                  <p className="mt-1.5 max-w-xl text-[15px] leading-7 text-white/70">{step.note}</p>
                </div>
              </div>
            ))}
          </Reveal>
          <Reveal y={20} blur={false}>
            <p className="mt-10 max-w-2xl rounded-[12px] border border-white/15 bg-white/[0.04] p-5 text-[15px] leading-7 text-white/80">
              {workflowProof}
            </p>
          </Reveal>
        </Chapter>

        <Chapter n="08" title="Challenges">
          <Reveal stagger y={24} blur={false} amount={0.04}>
            {challenges.map((item, i) => (
              <div
                key={item.problem}
                className="grid gap-x-10 gap-y-3 border-t border-white/10 py-8 last:border-b md:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)]"
              >
                <div className="flex gap-4">
                  <span className="pt-1 text-xs tabular-nums text-white/55">{pad(i + 1)}</span>
                  <h3 className="font-heading text-[clamp(1.25rem,1.9vw,1.6rem)] font-medium leading-[1.2] tracking-tight text-white">
                    {item.problem}
                  </h3>
                </div>
                <p className="text-[15px] leading-7 text-white/70 max-md:pl-8">{item.solution}</p>
              </div>
            ))}
          </Reveal>
        </Chapter>

        <Chapter n="09" title="Where It Stands">
          <Lead text="In service since November 2026. Here is exactly what that covers." />
          <Reveal stagger y={24} blur={false} className="mt-14 grid gap-x-10 gap-y-12 md:grid-cols-3">
            {scope.map((group) => (
              <div key={group.title}>
                <StatusChip status={group.status} className="border-b border-white/10 pb-4" />
                <h3 className="mt-5 font-heading text-xl font-medium tracking-tight text-white">{group.title}</h3>
                <ul className="mt-3">
                  {group.items.map((entry) => (
                    <li key={entry} className="border-b border-white/[0.07] py-3 text-[15px] leading-6 text-white/75">
                      {entry}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </Reveal>
        </Chapter>

        <Chapter n="10" title="Gallery" wide>
          <div className="mt-2 grid grid-cols-3 items-start gap-3 sm:grid-cols-4 lg:grid-cols-6 lg:gap-4">
            {gallery.map((screen) => {
              const landscape = screen.width > screen.height;
              return (
                <ScreenButton
                  key={screen.src}
                  screen={screen}
                  onOpen={open}
                  sizes={landscape ? '(max-width: 1024px) 94vw, 48vw' : '(max-width: 640px) 31vw, 16vw'}
                  className={`overflow-hidden rounded-[10px] outline outline-1 -outline-offset-1 outline-white/10 ${
                    landscape ? 'col-span-3 sm:col-span-4 lg:col-span-3' : ''
                  }`}
                />
              );
            })}
          </div>
          <p className="mt-6 text-[13px] text-white/55">
            Every screen is the real application, running on demo data with fictional guests.
          </p>
        </Chapter>

        <NextProject slug={SLUG} />
      </main>

      {lightbox !== null && (
        <Lightbox
          items={items}
          startIndex={lightbox}
          onClose={() => setLightbox(null)}
          projectTitle="Kadhamba’s Kitchen"
        />
      )}
    </div>
  );
}
