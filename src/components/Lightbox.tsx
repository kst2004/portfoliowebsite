'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { animate, utils } from 'animejs';
import { duration as D, ease as E, prefersReducedMotion, useIsoLayoutEffect } from '../motion';

type GalleryItem = string | { src: string; playbackRate?: number };

type LightboxProps = {
  items: GalleryItem[];
  startIndex: number;
  onClose: () => void;
  projectTitle?: string;
};

function LightboxVideo({ src, playbackRate = 1 }: { src: string; playbackRate?: number }) {
  const ref = useRef<HTMLVideoElement>(null);
  const handleCanPlay = () => {
    if (ref.current) ref.current.playbackRate = playbackRate;
  };
  return (
    <video
      ref={ref}
      autoPlay
      loop
      muted
      playsInline
      controls
      preload="metadata"
      onCanPlay={handleCanPlay}
      style={{ maxHeight: '80svh', width: '100%', objectFit: 'contain', borderRadius: '12px' }}
    >
      <source src={src} type="video/mp4" />
    </video>
  );
}

/**
 * Fullscreen media viewer.
 *
 * Owns its own exit. Every way out — the close button, Escape, a click on the
 * backdrop — routes through `requestClose`, which plays the dismissal and only
 * then tells the parent to unmount. The alternative is a presence wrapper in
 * the parent, which means the parent has to know how long the child's animation
 * takes; here the component that owns the animation owns the timing.
 *
 * `closing` also acts as the re-entrancy guard: a second Escape during the exit
 * is ignored rather than starting a second dismissal on an element that is
 * already halfway gone.
 */
export default function Lightbox({ items, startIndex, onClose, projectTitle }: LightboxProps) {
  const [current, setCurrent] = useState(startIndex);

  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const closing = useRef(false);
  /** Direction of the last change, so the incoming frame enters from the side
   *  the visitor asked it to come from. */
  const direction = useRef(0);

  // ── Entrance ────────────────────────────────────────────────────────────
  useIsoLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    utils.set(el, { opacity: 0 });
    animate(el, {
      opacity: 1,
      duration: prefersReducedMotion() ? D.instant : D.fast,
      ease: E.out,
    });

    return () => {
      utils.remove(el);
    };
  }, []);

  const requestClose = useCallback(() => {
    const el = containerRef.current;
    if (closing.current) return;
    closing.current = true;

    if (!el || prefersReducedMotion()) {
      onClose();
      return;
    }

    animate(el, {
      opacity: 0,
      duration: D.instant,
      ease: E.in,
      onComplete: onClose,
    });
  }, [onClose]);

  // ── Media change ────────────────────────────────────────────────────────
  // The stage is animated rather than remounted per slide: swapping React keys
  // would tear down and rebuild an <Image> or a playing <video> on every step
  // through the gallery.
  useIsoLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage || prefersReducedMotion()) return;

    animate(stage, {
      opacity: [0, 1],
      x: [direction.current * 48, 0],
      duration: D.fast,
      ease: E.out,
    });

    return () => {
      utils.remove(stage);
    };
  }, [current]);

  const step = useCallback(
    (delta: number) => {
      setCurrent((index) => {
        const next = index + delta;
        if (next < 0 || next > items.length - 1) return index;
        direction.current = delta;
        return next;
      });
    },
    [items.length],
  );

  const goTo = (index: number) => {
    direction.current = index > current ? 1 : -1;
    setCurrent(index);
  };

  // Keyboard navigation + focus trap
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        requestClose();
        return;
      }
      if (e.key === 'ArrowLeft') {
        step(-1);
        return;
      }
      if (e.key === 'ArrowRight') {
        step(1);
        return;
      }

      if (e.key === 'Tab') {
        const container = containerRef.current;
        if (!container) return;
        const focusables = Array.from(
          container.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [requestClose, step]);

  // Focus management: focus the close button on mount, restore on unmount
  useEffect(() => {
    const prevFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();
    return () => {
      if (prevFocused?.isConnected) prevFocused.focus();
    };
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const dx = touchStartX.current - e.changedTouches[0].clientX;
    const dy = Math.abs(touchStartY.current - e.changedTouches[0].clientY);
    if (Math.abs(dx) > 48 && dy < 60) step(dx > 0 ? 1 : -1);
  };

  const item = items[current];
  const isVideo = typeof item !== 'string';
  const src = typeof item === 'string' ? item : item.src;
  const imageAlt = projectTitle
    ? `${projectTitle} — image ${current + 1} of ${items.length}`
    : `Image ${current + 1} of ${items.length}`;

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label={projectTitle ? `${projectTitle} image viewer` : 'Image viewer'}
      className="fixed inset-0 z-[100] flex flex-col bg-black/96"
      style={{ backdropFilter: 'blur(28px)', opacity: 0 }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* ── Top bar ── */}
      <div className="flex shrink-0 items-center justify-between px-4 py-4 sm:px-6">
        <span aria-live="polite" className="text-xs uppercase tracking-[0.32em] text-white/55">
          {String(current + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
        </span>
        <button
          ref={closeButtonRef}
          onClick={requestClose}
          data-cursor="link"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.07] text-white/60 transition hover:border-white/30 hover:text-white"
          aria-label="Close image viewer"
        >
          <svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* ── Media ── */}
      <div
        className="relative flex flex-1 items-center justify-center overflow-hidden"
        style={{ touchAction: 'pinch-zoom' }}
        onClick={requestClose}
      >
        <div
          ref={stageRef}
          className="flex h-full w-full items-center justify-center px-2 sm:px-6"
          onClick={(e) => e.stopPropagation()}
        >
          {isVideo ? (
            <LightboxVideo src={src} playbackRate={typeof item !== 'string' ? item.playbackRate : 1} />
          ) : (
            /* next/image rather than a raw <img>: this was serving the full
               original asset, so opening the lightbox on a phone downloaded a
               multi-megabyte render to show it at ~390px wide. `fill` with
               object-contain keeps the letterboxed fit the raw tag had. */
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: '80svh',
                userSelect: 'none',
                WebkitUserSelect: 'none',
              }}
            >
              <Image
                src={src}
                alt={imageAlt}
                fill
                sizes="100vw"
                priority
                draggable={false}
                style={{ objectFit: 'contain', borderRadius: '12px' }}
              />
            </div>
          )}
        </div>
      </div>

      {/* ── Bottom nav ── */}
      <div className="shrink-0 px-4 pb-5 pt-3 sm:px-6">
        {items.length > 1 ? (
          <div className="flex items-center gap-4">
            <button
              onClick={() => step(-1)}
              disabled={current === 0}
              data-cursor="link"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/60 transition hover:border-white/30 hover:text-white disabled:pointer-events-none disabled:opacity-20"
              aria-label="Previous image"
            >
              <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>

            <div className="flex flex-1 items-center justify-center gap-1.5" role="tablist" aria-label="Image navigation">
              {items.map((_, i) => (
                <button
                  key={i}
                  onClick={() => goTo(i)}
                  role="tab"
                  aria-selected={i === current}
                  aria-label={`Image ${i + 1}`}
                  /* The visible dot stays 3px, but the pseudo-element widens
                     the hit area to a thumb-sized band. Without it these are
                     a 3px-tall target on the primary gallery control. */
                  className={`relative h-[3px] rounded-full transition-all duration-300 before:absolute before:-inset-y-5 before:-inset-x-1 before:content-[''] ${
                    i === current ? 'w-6 bg-white' : 'w-3 bg-white/25 hover:bg-white/45'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={() => step(1)}
              disabled={current === items.length - 1}
              data-cursor="link"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/60 transition hover:border-white/30 hover:text-white disabled:pointer-events-none disabled:opacity-20"
              aria-label="Next image"
            >
              <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </div>
        ) : (
          <p className="text-center text-xs uppercase tracking-[0.3em] text-white/20">
            tap outside to close
          </p>
        )}

        {items.length > 1 && (
          <p className="mt-2 text-center text-xs uppercase tracking-[0.26em] text-white/15 sm:hidden">
            swipe to navigate · pinch to zoom
          </p>
        )}
      </div>
    </div>
  );
}
