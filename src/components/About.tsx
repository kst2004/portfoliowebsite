'use client';

import Reveal from './Reveal';
import { processSteps } from '../data/content';
import { useTextReveal } from '../motion';

/**
 * About.
 *
 * Who is behind the work, and how its disciplines connect. The statement is
 * three short lines revealed one at a time from behind a mask; beneath it, the
 * account in the first person at reading size, and then the way of working as
 * a compact strip — four steps and what each one produces — rather than a
 * section of its own.
 */
export default function About() {
  const statementRef = useTextReveal<HTMLHeadingElement>({
    unit: 'lines',
    mask: true,
    distance: 36,
    stagger: 120,
    blur: false,
  });

  return (
    <section id="about" aria-labelledby="about-heading" className="section-shell">
      <div className="page-shell grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
        <Reveal y={16} blur={false}>
          <p className="kicker">About</p>
        </Reveal>

        <div>
          <h2
            id="about-heading"
            ref={statementRef}
            data-motion="pending"
            className="font-heading text-[clamp(2.2rem,5.4vw,6rem)] font-semibold uppercase leading-[0.95] tracking-[-0.02em] text-white"
          >
            Brand, 3D
            <br />
            and code.
            <br />
            <span className="text-white/45">One practice, in Hyderabad.</span>
          </h2>

          <Reveal stagger y={24} blur={false} delay={0.3} className="mt-14 grid gap-8 md:grid-cols-2 md:gap-x-12 md:gap-y-8">
            <p className="text-lg leading-8 text-white/80">
              I&rsquo;m Saiteja Kolan, a designer and developer based in Hyderabad. My client work
              covers brand identity, print, 3D visualization and motion, for businesses in
              hospitality, construction, food and beverage, sports, architecture and media.
            </p>
            <p className="text-lg leading-8 text-white/65">
              My product work is where those disciplines meet code. Kadhamba&rsquo;s Kitchen is a
              restaurant ordering platform I designed and built, from the interface a guest holds
              to the API and the live kitchen workflow behind it. It has been in service since
              November 2026.
            </p>
            <p className="text-lg leading-8 text-white/65 md:col-span-2 md:max-w-[46rem]">
              The method is the same in every medium. Start from a clear brief, design a system
              rather than a one-off, and hand over something that works without me in the room:
              print-ready files, a render a client can approve from, or software a kitchen can run
              a service on.
            </p>
          </Reveal>

          {/* How the work runs, compactly. */}
          <div id="process" className="mt-20 lg:mt-24">
            <Reveal y={16} blur={false}>
              <h3 className="text-xs font-medium uppercase tracking-[0.3em] text-white">How I work</h3>
            </Reveal>
            <Reveal
              stagger
              x={20}
              y={12}
              blur={false}
              amount={0.06}
              className="mt-8 grid gap-x-8 gap-y-10 border-t border-white/10 pt-8 sm:grid-cols-2 xl:grid-cols-4"
            >
              {processSteps.map((step, index) => (
                <div key={step.title}>
                  <p className="font-heading text-[2.2rem] font-semibold leading-none tabular-nums text-white/25">
                    {String(index + 1).padStart(2, '0')}
                  </p>
                  <h4 className="mt-4 font-heading text-xl font-medium tracking-tight text-white">{step.title}</h4>
                  <ul className="mt-3 space-y-1.5 text-[15px] leading-6 text-white/65">
                    {step.outputs.map((output) => (
                      <li key={output}>{output}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
