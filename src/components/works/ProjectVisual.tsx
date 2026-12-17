'use client';

import Image from 'next/image';
import { useEffect, useRef, type CSSProperties, type RefObject } from 'react';
import type { Piece, ProjectPresentation } from '../../data/presentation';
import { attachHoverVideo } from '../../motion';

type FrameProps = {
  piece: Piece;
  sizes: string;
  className?: string;
  style?: CSSProperties;
  hostRef?: RefObject<HTMLDivElement>;
  priority?: boolean;
};

/** One piece of artwork in its frame. The inner layer carries any zoom and
 *  hosts a hover video, so poster and clip are always framed identically. */
function Frame({ piece, sizes, className, style, hostRef, priority }: FrameProps) {
  return (
    <div
      className={`relative overflow-hidden ${className ?? ''}`}
      style={{ background: piece.background, ...style }}
    >
      <div
        ref={hostRef}
        className="absolute inset-0"
        style={piece.zoom ? { transform: `scale(${piece.zoom})` } : undefined}
      >
        <Image
          src={piece.src}
          alt={piece.alt}
          fill
          sizes={sizes}
          priority={priority}
          draggable={false}
          className={piece.fit === 'contain' ? 'object-contain' : 'object-cover'}
          style={piece.position ? { objectPosition: piece.position } : undefined}
        />
      </div>
    </div>
  );
}

const ratio = (piece: Piece): CSSProperties => ({ aspectRatio: `${piece.width} / ${piece.height}` });

/**
 * A project's composition, filling its positioned parent.
 *
 * Each layout is flex rather than grid so portrait pieces take their width from
 * the frame's height through `aspect-ratio` — artwork keeps its true proportions
 * at any size, and nothing that must not be cropped is.
 *
 * The root carries `data-reveal-inner`, so a parent can run the house image
 * reveal with this element as the part that settles from its overscale.
 */
export default function ProjectVisual({
  presentation: p,
  priority,
}: {
  presentation: ProjectPresentation;
  priority?: boolean;
}) {
  const videoHostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!p.video) return;
    const host = videoHostRef.current;
    // The whole card starts the preview, not just the frame the clip plays in.
    const trigger = host?.closest<HTMLElement>('[data-hover-root]') ?? host;
    return attachHoverVideo(host, trigger ?? null, p.video);
  }, [p.video]);

  const host = (i: number) => (p.video && (p.video.over ?? 0) === i ? videoHostRef : undefined);
  const [a, b, c] = p.pieces;

  let body;
  switch (p.layout) {
    case 'split':
      body = (
        <div className="flex h-full gap-3 p-3 lg:gap-4 lg:p-4">
          <Frame piece={a} sizes="40vw" className="h-full shrink-0" style={ratio(a)} hostRef={host(0)} priority={priority} />
          <Frame piece={b} sizes="50vw" className="h-full min-w-0 flex-1" hostRef={host(1)} />
        </div>
      );
      break;
    case 'board':
      body = (
        <div className="flex h-full gap-3 p-3 lg:gap-4 lg:p-4">
          <Frame piece={a} sizes="48vw" className="h-full min-w-0 flex-[1.5]" hostRef={host(0)} priority={priority} />
          <div className="flex min-w-0 flex-1 flex-col gap-3 lg:gap-4">
            <Frame piece={b} sizes="30vw" className="min-h-0 flex-1" hostRef={host(1)} />
            <Frame piece={c} sizes="30vw" className="min-h-0 flex-1" hostRef={host(2)} />
          </div>
        </div>
      );
      break;
    case 'stage':
      body = (
        <div className="flex h-full items-center justify-center">
          <Frame piece={a} sizes="35vw" className="h-full" style={ratio(a)} hostRef={host(0)} priority={priority} />
        </div>
      );
      break;
    case 'feature':
      // One render, featured: a frame about half the viewport wide, cropped in
      // toward its subject so the piece reads as the work itself rather than a
      // figure lost in the middle of a dark stage.
      body = (
        <div className="flex h-full items-center justify-center">
          <Frame piece={a} sizes="50vw" className="h-full w-[62%]" hostRef={host(0)} priority={priority} />
        </div>
      );
      break;
    case 'pair':
      body = (
        <div className="flex h-full items-center justify-center gap-3 p-3 lg:gap-5 lg:p-6">
          {p.pieces.map((piece, i) => (
            <Frame
              key={piece.src}
              piece={piece}
              sizes="30vw"
              className="h-full min-w-0"
              style={ratio(piece)}
              hostRef={host(i)}
              priority={priority && i === 0}
            />
          ))}
        </div>
      );
      break;
    default:
      body = <Frame piece={a} sizes="80vw" className="h-full w-full" hostRef={host(0)} priority={priority} />;
  }

  return (
    <div data-reveal-inner className="absolute inset-0" style={{ background: p.tone, filter: p.lift }}>
      {body}
    </div>
  );
}
