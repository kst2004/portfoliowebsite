/* ============================================================================
   MAGNETIC CONTROLS
   ----------------------------------------------------------------------------
   A control leans toward an approaching pointer, and its label leans less than
   the control does — the few pixels of disagreement between the two are what
   give it a face and a body instead of one sliding block.

   Travel is capped hard at `magnetic.max` (8px). Proximity decides how much of
   that is used, so the pull arrives gradually rather than switching on at the
   edge of the radius.

   ── Geometry ──────────────────────────────────────────────────────────────
   Positions are cached in viewport space and marked stale whenever the page
   scrolls or resizes, then re-read lazily on the next pointer frame. That covers
   controls in fixed chrome (the navbar), whose document position changes on
   every scroll, and it means a page scrolled without moving the mouse does no
   measuring at all. The control's own offset is subtracted from each reading,
   or the element would chase its own displaced centre.

   The transform lands on a wrapper, never on the control: the glass system
   owns `transform` on `.lg-button:hover`.
   ========================================================================== */

import { createAnimatable } from 'animejs';
import type { AnimatableObject } from 'animejs';
import { ease as E, magnetic as M } from './config';
import { allowsRichMotion } from './env';
import { subscribePointer } from './pointerDriver';
import { subscribeMeasure, subscribeScroll } from './scrollDriver';

export type MagneticOptions = {
  /** Distance from the control's edge, in px, at which attraction starts. */
  radius?: number;
  /** Fraction of the pointer offset travelled, before the cap. */
  pull?: number;
  /** Maximum travel, px. */
  max?: number;
};

const clamp = (v: number, limit: number) => Math.max(-limit, Math.min(limit, v));

export function attachMagnetic(el: HTMLElement | null, options: MagneticOptions = {}): () => void {
  if (!el || !allowsRichMotion()) return () => {};

  const radius = options.radius ?? M.radius;
  const pull = options.pull ?? M.pull;
  const max = options.max ?? M.max;
  const inner = el.querySelector<HTMLElement>('[data-magnetic-inner]');

  const body: AnimatableObject = createAnimatable(el, {
    x: { duration: M.duration, ease: E.track },
    y: { duration: M.duration, ease: E.track },
  });
  const face: AnimatableObject | null = inner
    ? createAnimatable(inner, {
        x: { duration: M.duration * 1.15, ease: E.track },
        y: { duration: M.duration * 1.15, ease: E.track },
      })
    : null;

  let cx = 0;
  let cy = 0;
  let halfW = 0;
  let halfH = 0;
  let stale = true;
  let engaged = false;

  const measure = () => {
    const rect = el.getBoundingClientRect();
    // Remove the offset this controller has itself applied.
    const ox = Number(body.x()) || 0;
    const oy = Number(body.y()) || 0;
    halfW = rect.width / 2;
    halfH = rect.height / 2;
    cx = rect.left + halfW - ox;
    cy = rect.top + halfH - oy;
    stale = false;
  };

  const release = () => {
    if (!engaged) return;
    engaged = false;
    // Slower out than in: an approach should feel like attraction, a departure
    // like relaxing.
    body.x(0, M.releaseDuration, E.out);
    body.y(0, M.releaseDuration, E.out);
    face?.x(0, M.releaseDuration, E.out);
    face?.y(0, M.releaseDuration, E.out);
  };

  const stopPointer = subscribePointer(({ x, y, active }) => {
    if (!active) {
      release();
      return;
    }
    if (stale) measure();

    const dx = x - cx;
    const dy = y - cy;
    // Distance to the control's edge, not its centre, so a wide button and a
    // small one engage at the same visual distance.
    const edgeX = Math.max(0, Math.abs(dx) - halfW);
    const edgeY = Math.max(0, Math.abs(dy) - halfH);

    if (edgeX > radius || edgeY > radius) {
      release();
      return;
    }

    engaged = true;
    const strength = 1 - Math.min(1, Math.hypot(edgeX, edgeY) / radius);

    body.x(clamp(dx * pull * strength, max));
    body.y(clamp(dy * pull * strength, max));
    face?.x(clamp(dx * M.labelPull * strength, M.labelMax));
    face?.y(clamp(dy * M.labelPull * strength, M.labelMax));
  });

  // Scrolling carries the control out from under a still pointer — let go, and
  // re-measure on the next pointer frame.
  const stopScroll = subscribeScroll(() => {
    stale = true;
    release();
  });
  const stopMeasure = subscribeMeasure(() => {
    stale = true;
  });

  return () => {
    stopPointer();
    stopScroll();
    stopMeasure();
    body.revert();
    face?.revert();
    // An identity transform would keep a compositor layer alive on the wrapper.
    el.style.transform = '';
    if (inner) inner.style.transform = '';
  };
}
