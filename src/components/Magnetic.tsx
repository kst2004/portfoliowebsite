'use client';

import type { ReactNode } from 'react';
import { useMagnetic } from '../motion';

type MagneticProps = {
  children: ReactNode;
  className?: string;
  /** Distance from the control's edge at which attraction begins, in px. */
  radius?: number;
  /** Fraction of the pointer offset the control travels. */
  pull?: number;
  /** Maximum travel in px (defaults to the house cap of 8). */
  max?: number;
};

/**
 * Wraps a control so it leans toward an approaching pointer.
 *
 * A wrapper rather than a prop on the control itself, for one hard reason: the
 * glass system already animates `transform` on `.lg-button:hover`. Putting the
 * magnetic transform on the same element would give two independent writers one
 * property, and the winner would be whichever happened to run last that frame.
 *
 * Reserve it for the handful of controls that genuinely lead somewhere. A page
 * where everything is magnetic is a page where nothing is emphasised, and the
 * effect stops reading as attention and starts reading as instability.
 */
export default function Magnetic({ children, className, radius, pull, max }: MagneticProps) {
  const ref = useMagnetic<HTMLSpanElement>({ radius, pull, max });

  return (
    <span ref={ref} className={className ? `mt-magnetic ${className}` : 'mt-magnetic'}>
      {children}
    </span>
  );
}
