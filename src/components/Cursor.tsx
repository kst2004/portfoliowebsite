'use client';

import { useEffect, useRef } from 'react';
import { createCursor, useMotionCapabilities } from '../motion';

/**
 * The custom pointer.
 *
 * Mounted only once `useMotionCapabilities` has confirmed a hovering pointer and
 * no Reduce Motion preference — which it can only know after mount, so this
 * renders nothing on the server and nothing on the first client pass. That is
 * deliberate: deciding on the server would mean guessing, and guessing wrong
 * means either a touch device carrying a cursor it can never move, or a
 * hydration mismatch on the element that sits above everything else on the page.
 *
 * Behaviour lives in `motion/cursor.ts`. This component owns only the markup and
 * the mount decision, so the state machine can be reasoned about without React
 * in the way.
 */
export default function Cursor() {
  const { rich } = useMotionCapabilities();

  const rootRef = useRef<HTMLDivElement>(null);
  const ringWrapRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const dotWrapRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!rich) return;
    const root = rootRef.current;
    const ringWrap = ringWrapRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;
    const dotWrap = dotWrapRef.current;
    const dot = dotRef.current;
    if (!root || !ringWrap || !ring || !label || !dotWrap || !dot) return;

    return createCursor({ root, ringWrap, ring, label, dotWrap, dot });
  }, [rich]);

  if (!rich) return null;

  return (
    <div ref={rootRef} className="mt-cursor" aria-hidden="true">
      <div ref={ringWrapRef} className="mt-cursor__body">
        <div ref={ringRef} className="mt-cursor__ring">
          <span ref={labelRef} className="mt-cursor__label" />
        </div>
      </div>
      <div ref={dotWrapRef} className="mt-cursor__body">
        <div ref={dotRef} className="mt-cursor__dot" />
      </div>
    </div>
  );
}
