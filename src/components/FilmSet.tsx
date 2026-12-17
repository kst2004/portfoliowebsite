'use client';

import Image from 'next/image';
import { useId, useState } from 'react';
import FilmPlayer from './FilmPlayer';
import type { Film } from '../data/kadhambas';

type FilmSetProps = {
  films: Film[];
  note: string;
  /** Load the first poster eagerly when the set is the first thing on the page. */
  priority?: boolean;
  /** Marks the player as the landing place of a shared-element transition. */
  sharedTarget?: string;
};

/**
 * Several films behind one player.
 *
 * The player shows one film; the row under it picks which. Choosing a film only
 * swaps the poster: nothing of any video is requested until play is pressed,
 * so three films cost a page no more than one.
 */
export default function FilmSet({ films, note, priority, sharedTarget }: FilmSetProps) {
  const [index, setIndex] = useState(0);
  const id = useId();
  const current = films[index];

  return (
    <div>
      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-${index}`}
        data-shared-target={sharedTarget}
        className="relative overflow-hidden rounded-[20px] outline outline-1 -outline-offset-1 outline-white/[0.08]"
      >
        {/* Keyed by film so a playing video is torn down when another is chosen. */}
        <FilmPlayer
          key={current.key}
          title={current.title}
          poster={current.poster}
          hd={current.hd}
          sd={current.sd}
          length={current.length}
          priority={priority}
        />
      </div>

      <div role="tablist" aria-label="Films" className="mt-3 grid gap-3 sm:grid-cols-3">
        {films.map((item, i) => {
          const selected = i === index;
          return (
            <button
              key={item.key}
              id={`${id}-tab-${i}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${id}-panel`}
              onClick={() => setIndex(i)}
              data-cursor="link"
              className={`group flex min-h-11 items-center gap-4 rounded-2xl border p-2.5 text-left transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${
                selected ? 'border-white/45 bg-white/[0.07]' : 'border-white/10 bg-white/[0.02] hover:border-white/25'
              }`}
            >
              <span className="relative block aspect-video w-24 shrink-0 overflow-hidden rounded-lg bg-black sm:w-28">
                <Image src={item.poster} alt="" fill sizes="112px" className="object-cover" />
              </span>
              <span className="min-w-0">
                <span className="flex items-baseline gap-2 text-xs uppercase tracking-[0.2em] text-white/55">
                  <span className="tabular-nums">{item.number}</span>
                  <span className="tabular-nums">{item.length}</span>
                </span>
                <span className={`mt-1 block text-[15px] font-medium leading-5 ${selected ? 'text-white' : 'text-white/80'}`}>{item.name}</span>
                <span className="mt-0.5 block text-[13px] leading-5 text-white/55">{item.blurb}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-col gap-3 text-[13px] leading-6 text-white/60 sm:flex-row sm:items-start sm:justify-between">
        <p className="sm:max-w-xl">{note}</p>
        <details className="shrink-0 sm:max-w-md sm:text-right">
          <summary className="inline-flex min-h-11 cursor-pointer items-center text-white/80 underline decoration-white/30 underline-offset-4 hover:text-white sm:-mt-2.5">
            What this film shows
          </summary>
          <ol className="mt-2 list-decimal space-y-2 pl-5 text-left text-white/70">
            {current.outline.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ol>
        </details>
      </div>
    </div>
  );
}
