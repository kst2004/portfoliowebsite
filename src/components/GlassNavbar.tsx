'use client';

import { useRef, useState, type ReactNode } from 'react';
import LiquidGlass from './LiquidGlass';
import { subscribeScroll, useIsoLayoutEffect } from '../motion';

type GlassNavbarProps = {
  children: ReactNode;
  /** Scroll distance before the glass materialises, in px. */
  threshold?: number;
  /** Scroll distance before the bar draws in to a compact pill, in px. */
  compactAt?: number;
};

/**
 * Floating navigation chrome, in three states.
 *
 *   bare     At the very top, over the hero: no pane at all. Glass needs
 *            something behind it to refract; over an empty hero it only fogs a
 *            flat colour.
 *   lifted   As soon as content passes beneath: the glass pane materialises.
 *   compact  Past the hero: the full-width bar draws in to a smaller, more
 *            isolated pill, so it stops competing with the work for width.
 *            Scrolling back toward the top reverses it.
 *
 * One element throughout, states toggled by class — swapping elements would
 * remount the subtree on scroll and drop keyboard focus mid-tab.
 */
export default function GlassNavbar({ children, threshold = 24, compactAt = 160 }: GlassNavbarProps) {
  const [state, setState] = useState({ lifted: false, compact: false });
  const current = useRef(state);

  useIsoLayoutEffect(() => {
    return subscribeScroll(({ y }) => {
      const next = { lifted: y > threshold, compact: y > compactAt };
      if (next.lifted === current.current.lifted && next.compact === current.current.compact) return;
      current.current = next;
      setState(next);
    });
  }, [threshold, compactAt]);

  return (
    <LiquidGlass
      as="nav"
      radius="capsule"
      className={`lg-nav flex items-center justify-between px-5 py-3 text-sm lg:px-7${
        state.lifted ? '' : ' lg-nav--bare'
      }${state.compact ? ' lg-nav--compact' : ''}`}
    >
      {children}
    </LiquidGlass>
  );
}
