/* ============================================================================
   HOVER VIDEO PREVIEWS
   ----------------------------------------------------------------------------
   Motion projects show a poster frame and play a muted loop while the pointer
   is over them.

   Nothing is downloaded until the first hover: the <video> element is created on
   demand, so a visitor who never points at a motion project never pays for its
   clip. Only one preview plays at a time across the whole page, previews stop
   the moment their card leaves the viewport, and none of it happens for Reduce
   Motion or a Save-Data connection — the poster is the whole experience there.
   ========================================================================== */

import { prefersReducedMotion } from './env';

let playing: HTMLVideoElement | null = null;

const saveData = () =>
  typeof navigator !== 'undefined' &&
  (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

export type HoverVideoOptions = {
  src: string;
  playbackRate?: number;
};

/**
 * `host` receives the video and the `is-playing` class; `trigger` is the element
 * whose hover starts playback (usually the whole card around the host).
 */
export function attachHoverVideo(
  host: HTMLElement | null,
  trigger: HTMLElement | null,
  options: HoverVideoOptions,
): () => void {
  if (!host || !trigger || prefersReducedMotion() || saveData()) return () => {};

  let video: HTMLVideoElement | null = null;
  let wanted = false;

  const ensure = () => {
    if (video) return video;
    const el = document.createElement('video');
    el.muted = true;
    el.loop = true;
    el.playsInline = true;
    el.preload = 'auto';
    el.setAttribute('aria-hidden', 'true');
    el.tabIndex = -1;
    el.className = 'mt-hover-video';
    el.src = options.src;
    // Revealed on `playing`, not on play(): a clip still buffering would
    // otherwise fade in as a black rectangle over the poster.
    el.addEventListener('playing', () => {
      if (wanted) host.classList.add('is-playing');
    });
    host.appendChild(el);
    video = el;
    return el;
  };

  const start = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    wanted = true;
    const el = ensure();
    if (playing && playing !== el) playing.pause();
    playing = el;
    if (options.playbackRate) el.playbackRate = options.playbackRate;
    el.play().catch(() => {
      /* Autoplay refused — the poster simply stays. */
    });
  };

  const stop = () => {
    wanted = false;
    host.classList.remove('is-playing');
    if (!video) return;
    video.pause();
    // Rewound so the next hover starts from the beginning of the loop, and so
    // the frame left under the fading video matches the poster's framing.
    video.currentTime = 0;
    if (playing === video) playing = null;
  };

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) stop();
    },
    { threshold: 0 },
  );
  observer.observe(host);

  trigger.addEventListener('pointerenter', start);
  trigger.addEventListener('pointerleave', stop);

  return () => {
    trigger.removeEventListener('pointerenter', start);
    trigger.removeEventListener('pointerleave', stop);
    observer.disconnect();
    stop();
    if (video) {
      // Dropping the source releases the decoder and any buffered data.
      video.removeAttribute('src');
      video.load();
      video.remove();
      video = null;
    }
  };
}
