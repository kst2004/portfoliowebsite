'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';

type FilmPlayerProps = {
  title: string;
  poster: string;
  /** Full-quality file, for wide screens on an unmetered connection. */
  hd: string;
  /** Lighter file, for phones and anyone who has asked to save data. */
  sd: string;
  /** "1:06" — printed on the poster so the commitment is known before play. */
  length: string;
  /** Load the poster eagerly when the player is the first thing on the page. */
  priority?: boolean;
  className?: string;
};

/**
 * A film behind its poster.
 *
 * Nothing of the video is requested until the visitor presses play: the page
 * loads one optimised still, and the element, its controls and the first bytes
 * of the file only exist after that click. The file is chosen at that moment
 * too — the lighter encode on a narrow screen or under Save-Data.
 *
 * It never plays on its own, so it needs no reduced-motion branch and never
 * surprises anyone with sound.
 */
export default function FilmPlayer({ title, poster, hd, sd, length, priority, className }: FilmPlayerProps) {
  const [src, setSrc] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const play = () => {
    const saveData =
      typeof navigator !== 'undefined' &&
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    const wide = window.matchMedia('(min-width: 1024px)').matches;
    setSrc(wide && !saveData ? hd : sd);
  };

  return (
    <div className={`relative aspect-video overflow-hidden bg-black ${className ?? ''}`}>
      {src ? (
        // The site's custom cursor hides the native one; over a video's own
        // controls the real pointer has to come back.
        <div data-native-cursor className="absolute inset-0">
          <video
            ref={videoRef}
            src={src}
            poster={poster}
            controls
            autoPlay
            playsInline
            preload="auto"
            aria-label={title}
            className="h-full w-full bg-black object-contain"
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={play}
          data-cursor-label="Play"
          aria-label={`Play film: ${title} (${length}, with sound)`}
          className="group absolute inset-0 block focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/80"
        >
          <Image
            src={poster}
            alt=""
            fill
            priority={priority}
            sizes="(max-width: 1440px) 94vw, 1330px"
            className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
          />
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />

          <span
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-black/35 backdrop-blur-md transition-[transform,background-color,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 group-hover:border-white group-hover:bg-white sm:h-24 sm:w-24"
          >
            <svg
              width="22"
              height="24"
              viewBox="0 0 22 24"
              className="ml-1 fill-white transition-colors duration-500 group-hover:fill-black"
            >
              <path d="M2 1.5v21a1 1 0 0 0 1.5.86l17.5-10.5a1 1 0 0 0 0-1.72L3.5.64A1 1 0 0 0 2 1.5Z" />
            </svg>
          </span>

          <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 text-left text-xs uppercase tracking-[0.22em] text-white/85 sm:p-6">
            <span>Play film</span>
            <span className="tabular-nums">{length} · Sound on</span>
          </span>
        </button>
      )}
    </div>
  );
}
