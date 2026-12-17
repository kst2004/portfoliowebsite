'use client';

import type { ReactNode } from 'react';
import Reveal from './Reveal';
import { useTextReveal } from '../motion';

type SectionIntroProps = {
  /** The small pill above the heading. */
  kicker: string;
  children: ReactNode;
  className?: string;
};

/**
 * The kicker-and-heading pair that opens a section.
 *
 * Centralised so every section opens the same way — consistency is what makes a
 * motion system read as a system. The heading rises line by line from behind a
 * mask, the same language as the hero's name; line-level rather than word-level,
 * because a sentence assembling itself word by word delays the reading it is
 * meant to introduce.
 */
export default function SectionIntro({ kicker, children, className }: SectionIntroProps) {
  const headingRef = useTextReveal<HTMLHeadingElement>({
    unit: 'lines',
    mask: true,
    distance: 36,
    stagger: 90,
    blur: false,
    // Trails the kicker — the label first, then the statement.
    delay: 120,
  });

  return (
    <div className={className}>
      <Reveal y={16} blur={false}>
        <p className="kicker">{kicker}</p>
      </Reveal>
      <h2 ref={headingRef} data-motion="pending" className="section-heading max-w-5xl">
        {children}
      </h2>
    </div>
  );
}
