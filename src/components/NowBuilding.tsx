'use client';

import Reveal from './Reveal';
import SectionIntro from './SectionIntro';
import { nowBuilding } from '../data/content';

/**
 * Now building.
 *
 * Work that exists but is not finished, or finished but not released. Each row
 * names its stage in plain words, in the same typographic rows as the rest of
 * the page — so unfinished work is shown as unfinished, never dressed as a
 * launch.
 */
export default function NowBuilding() {
  return (
    <section id="now-building" className="section-shell">
      <div className="page-shell">
        <SectionIntro kicker="Now building">In progress, and labelled that way.</SectionIntro>

        <Reveal stagger y={24} blur={false} amount={0.06} className="mt-14 border-b border-white/10 lg:mt-20">
          {nowBuilding.map((item, index) => (
            <article
              key={item.title}
              className="grid gap-x-8 gap-y-4 border-t border-white/10 py-8 sm:grid-cols-[4rem_minmax(0,1fr)] lg:grid-cols-[4rem_minmax(0,1.1fr)_minmax(0,1fr)_12rem] lg:items-baseline lg:py-10"
            >
              <span className="hidden font-heading text-sm tabular-nums text-white/55 sm:block">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div>
                <h3 className="font-heading text-[clamp(1.5rem,2.4vw,2.2rem)] font-semibold leading-[1.05] tracking-tight text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs uppercase tracking-[0.22em] text-white/60">{item.project}</p>
              </div>
              <p className="max-w-md text-[15px] leading-7 text-white/65 sm:col-start-2 lg:col-start-3">{item.note}</p>
              <div className="sm:col-start-2 lg:col-start-4 lg:text-right">
                <p className="inline-flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.2em] text-white">
                  <span aria-hidden="true" className="relative inline-block h-2 w-2 overflow-hidden rounded-full border border-white/80">
                    <span className="absolute inset-y-0 left-0 w-1/2 bg-white/80" />
                  </span>
                  {item.stage}
                </p>
                <p className="mt-2 text-xs text-white/55">Updated {item.updated}</p>
              </div>
            </article>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
