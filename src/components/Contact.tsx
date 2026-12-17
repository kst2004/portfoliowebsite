'use client';

import Reveal from './Reveal';
import Magnetic from './Magnetic';
import { contactItems, engagements } from '../data/content';
import { useTextReveal } from '../motion';

/**
 * The closing section: one statement, one action.
 *
 * The existing line is set as a stack of large, masked lines; beneath it, what an
 * enquiry can be about, and a
 * single call to action — magnetic, with the underline drawing in on hover —
 * so the page ends on a clear next step rather than a list of options. The
 * email and phone details follow at reading size for anyone who wants them
 * directly.
 */
export default function Contact() {
  const email = contactItems.find((item) => item.label === 'Email');
  const statementRef = useTextReveal<HTMLHeadingElement>({
    unit: 'lines',
    mask: true,
    distance: 44,
    stagger: 120,
    blur: false,
  });

  return (
    <section id="contact" className="section-shell">
      <div className="page-shell">
        <Reveal y={16} blur={false}>
          <p className="kicker">Contact</p>
        </Reveal>

        <h2
          ref={statementRef}
          data-motion="pending"
          className="font-heading text-[clamp(3.2rem,11vw,11rem)] font-semibold uppercase leading-[0.86] tracking-[-0.02em] text-white"
        >
          Let&apos;s build
          <br />
          something
          <br />
          meaningful.
        </h2>

        {/* What an enquiry can be about — so the first message can be specific. */}
        <Reveal stagger y={24} blur={false} delay={0.2} className="mt-14 grid gap-x-10 border-b border-white/10 sm:grid-cols-3 lg:mt-20">
          {engagements.map((item) => (
            <div key={item.title} className="border-t border-white/10 py-6">
              <h3 className="font-heading text-xl font-medium tracking-tight text-white">{item.title}</h3>
              <p className="mt-2 text-[15px] leading-7 text-white/65">{item.note}</p>
            </div>
          ))}
        </Reveal>

        <Reveal y={24} blur={false} delay={0.3} className="mt-14 flex flex-col gap-12 lg:mt-16 lg:flex-row lg:items-end lg:justify-between">
          {email && (
            <Magnetic>
              <a
                href={email.href}
                data-cursor-label="Email ↗"
                className="group inline-flex min-h-11 items-center gap-4 font-heading text-[clamp(1.6rem,3.4vw,3rem)] font-semibold uppercase tracking-tight text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-8 focus-visible:ring-offset-ink"
              >
                <span className="mt-underline">Get in touch</span>
                <span aria-hidden="true" className="mt-arrow mt-arrow--diagonal">
                  ↗
                </span>
              </a>
            </Magnetic>
          )}

          <dl className="grid gap-6 sm:grid-cols-3 sm:gap-12">
            {contactItems.map((item) => (
              <div key={item.label}>
                <dt className="text-xs uppercase tracking-[0.28em] text-white/55">{item.label}</dt>
                <dd className="mt-1">
                  <a
                    href={item.href}
                    data-cursor="link"
                    className="mt-underline inline-flex min-h-11 items-center text-base text-white/85 transition-colors hover:text-white"
                  >
                    {item.value}
                  </a>
                </dd>
              </div>
            ))}
            <div>
              <dt className="text-xs uppercase tracking-[0.28em] text-white/55">Based in</dt>
              <dd className="mt-1 flex min-h-11 items-center text-base text-white/85">Hyderabad, India</dd>
            </div>
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
