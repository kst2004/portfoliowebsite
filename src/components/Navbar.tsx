'use client';

import { useEffect, useRef, useState } from 'react';
import { animate, createTimeline, stagger as animeStagger, utils } from 'animejs';
import { navItems } from '../data/content';
import Logo from './Logo';
import GlassNavbar from './GlassNavbar';
import GlassButton from './GlassButton';
import Magnetic from './Magnetic';
import {
  duration as D,
  ease as E,
  onIntroComplete,
  prefersReducedMotion,
  stagger as S,
  travel,
  useIsoLayoutEffect,
} from '../motion';

/**
 * Site navigation.
 *
 * Three pieces of motion, each solving a different problem:
 *
 *   Entrance      The bar arrives after the loader rather than with the page,
 *                 so the hero owns the first moment on its own.
 *   Indicator     A single pill that travels between links. One element moving
 *                 reads as a pointer following the cursor; a background on each
 *                 link fading in and out reads as five separate hovers.
 *   Mobile menu   A real open and close, animated in both directions.
 *
 * The mobile overlay is mounted and unmounted around its animation — `visible`
 * governs DOM presence, `menuOpen` governs direction — because a menu left in
 * the tree at `opacity: 0` is still a focus trap, still a scroll blocker, and
 * still reachable by a screen reader.
 */
export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [visible, setVisible] = useState(false);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const linksRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  /** How far open the mobile panel is, 0-100. Shared by the open and close
   *  timelines so either can pick up exactly where the other was interrupted. */
  const menuReveal = useRef({ value: 0 });

  const close = () => setMenuOpen(false);

  // ── Bar entrance ────────────────────────────────────────────────────────
  useIsoLayoutEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    const reduced = prefersReducedMotion();
    const items = Array.from(bar.querySelectorAll<HTMLElement>('[data-nav-item]'));

    const [logo, ...rest] = items;
    utils.set(bar, { opacity: 0 });
    if (!reduced && items.length) utils.set(items, { opacity: 0, y: 10 });
    bar.dataset.motion = 'ready';

    const stop = onIntroComplete(() => {
      if (reduced) {
        animate(bar, { opacity: 1, duration: D.fast, ease: 'linear' });
        return;
      }

      // The same clock as the hero: the mark fades in at 150ms, the links rise
      // into place from 250ms — one score for the whole first screen.
      const timeline = createTimeline({ defaults: { ease: E.out } }).add(bar, { opacity: 1, duration: 500 }, 150);
      if (logo) timeline.add(logo, { opacity: 1, y: 0, duration: 700 }, 150);
      if (rest.length) {
        timeline.add(rest, { opacity: 1, y: 0, duration: 700, delay: animeStagger(S.items * 0.85) }, 250);
      }
    });

    return () => {
      stop();
      utils.remove(bar);
      if (items.length) utils.remove(items);
    };
  }, []);

  // ── Hover indicator ─────────────────────────────────────────────────────
  useEffect(() => {
    const container = linksRef.current;
    const indicator = indicatorRef.current;
    if (!container || !indicator || prefersReducedMotion()) return;

    let active: HTMLElement | null = null;

    const moveTo = (link: HTMLElement) => {
      active = link;
      // offsetLeft/offsetWidth against the positioned container: no
      // getBoundingClientRect, so no forced layout flush on a hover.
      animate(indicator, {
        x: link.offsetLeft,
        width: link.offsetWidth,
        opacity: 1,
        duration: D.fast,
        ease: E.out,
      });
    };

    const onOver = (event: PointerEvent) => {
      const link = (event.target as Element | null)?.closest?.('[data-nav-item]') as HTMLElement | null;
      if (!link || link === active) return;
      moveTo(link);
    };

    const onLeave = () => {
      active = null;
      // Fades where it stands rather than returning to an origin — there is no
      // resting position for a pointer that has left.
      animate(indicator, { opacity: 0, duration: D.instant, ease: E.out });
    };

    container.addEventListener('pointerover', onOver);
    container.addEventListener('pointerleave', onLeave);

    return () => {
      container.removeEventListener('pointerover', onOver);
      container.removeEventListener('pointerleave', onLeave);
      utils.remove(indicator);
    };
  }, []);

  // ── Mobile menu: mount on open, unmount after the exit ──────────────────
  useEffect(() => {
    if (menuOpen) setVisible(true);
  }, [menuOpen]);

  useIsoLayoutEffect(() => {
    const menu = menuRef.current;
    if (!visible || !menu) return;

    const panel = menu.querySelector<HTMLElement>('[data-menu-panel]') ?? menu;
    const items = Array.from(menu.querySelectorAll<HTMLElement>('[data-menu-item]'));

    if (prefersReducedMotion()) {
      if (!menuOpen) setVisible(false);
      return;
    }

    // The clip is driven from a number rather than animated as a clip-path
    // string. Anime interpolates strings by pairing their numbers in order, and
    // the browser rewrites `inset(0% 0% 100% 0%)` to `inset(0% 0% 100%)` when
    // read back — so a close that starts from the element's live value pairs the
    // wrong numbers. A plain 0-100 value has nothing to normalise.
    const reveal = menuReveal.current;
    const paint = () => {
      panel.style.clipPath = `inset(0% 0% ${(100 - reveal.value).toFixed(2)}% 0%)`;
    };

    if (menuOpen) {
      // Only stage from scratch on a fresh mount. Reopening mid-close carries on
      // from wherever the panel and items had got to.
      if (reveal.value === 0) {
        paint();
        utils.set(items, { opacity: 0, y: travel.md });
      }

      // Timed to settle inside ~750ms. A menu is a control, not a scene: the
      // visitor has already decided where they want to go.
      const timeline = createTimeline({ defaults: { ease: E.out } })
        // The panel opens first and the contents arrive inside it, so the menu
        // reads as a surface being drawn down rather than a list appearing.
        .add(reveal, { value: 100, duration: D.fast, ease: E.inOut, onUpdate: paint })
        .add(items, { opacity: 1, y: 0, duration: 440, delay: animeStagger(40) }, '-=200');

      // Pause, never revert. Reverting restores the values from before the
      // timeline was built — the hidden, staged state — so the close that
      // follows would start from "already closed" and the menu would snap shut.
      return () => {
        timeline.pause();
      };
    }

    // Closing. Items leave together and faster than they arrived — a dismissal
    // as long as the entrance feels like the interface is reluctant to let go.
    const timeline = createTimeline({ defaults: { ease: E.in } })
      .add(items, {
        opacity: 0,
        y: -travel.sm,
        duration: D.instant,
        delay: animeStagger(24, { from: 'last' }),
      })
      .add(
        reveal,
        {
          value: 0,
          duration: D.fast,
          ease: E.inOut,
          onUpdate: paint,
          onComplete: () => setVisible(false),
        },
        '-=60',
      );

    return () => {
      timeline.pause();
    };
  }, [menuOpen, visible]);

  // Scroll lock while the overlay is present — not merely while it is open, or
  // the page would start scrolling underneath the closing animation.
  useEffect(() => {
    if (!visible) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [visible]);

  // Focus trap, armed only while the menu is genuinely open.
  useEffect(() => {
    if (!menuOpen || !visible) return;

    const menu = menuRef.current;
    if (!menu) return;

    const focusables = Array.from(
      menu.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
    );
    focusables[0]?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        close();
        return;
      }
      if (e.key !== 'Tab' || !focusables.length) return;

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
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      triggerRef.current?.focus();
    };
  }, [menuOpen, visible]);

  return (
    <>
      {/* `data-site-header` lets a pinned gallery ask the bar to step aside
          (see Exhibition and motion.css) without owning its state. */}
      <header data-site-header className="fixed inset-x-0 top-0 z-50">
        {/* Inset on all sides — the pane floats above the page rather than
            clamping to the viewport edge. */}
        <div ref={barRef} className="page-shell py-5" data-motion="pending">
          <GlassNavbar>
            <a
              href="#top"
              onClick={close}
              data-nav-item
              data-cursor="nav"
              className="inline-flex min-h-11 items-center text-white transition-opacity duration-300 hover:opacity-70"
              aria-label="Saiteja Kolan — back to top"
            >
              <Logo className="nav-logo h-7 w-auto" decorative />
            </a>

            <div ref={linksRef} className="relative hidden items-center gap-2 md:flex">
              {/* The travelling pill. One element for the whole row, parked
                  transparent until a pointer gives it somewhere to be. */}
              <span
                ref={indicatorRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 rounded-full bg-white/[0.09]"
                style={{ width: 0, opacity: 0 }}
              />
              {navItems.map((item) => (
                // A few pixels of pull, no more — links sit close together, and
                // a row of items all leaning at once would read as wobble.
                <Magnetic key={item.href} max={5} radius={36}>
                  <a
                    href={item.href}
                    data-nav-item
                    data-cursor="nav"
                    className="relative inline-flex min-h-10 items-center rounded-full px-3.5 text-white/75 transition-colors duration-300 hover:text-white"
                  >
                    {item.label}
                  </a>
                </Magnetic>
              ))}
            </div>

            <div className="flex items-center gap-3" data-nav-item>
              <Magnetic className="hidden sm:inline-flex">
                <GlassButton
                  as="a"
                  href="#contact"
                  data-cursor="link"
                  className="px-5 py-3 text-xs uppercase tracking-[0.22em]"
                >
                  Contact
                </GlassButton>
              </Magnetic>

              <GlassButton
                as="a"
                href="#contact"
                data-cursor="link"
                className="px-5 py-3 text-xs uppercase tracking-[0.22em] sm:hidden"
              >
                Contact
              </GlassButton>

              <button
                ref={triggerRef}
                onClick={() => setMenuOpen((v) => !v)}
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                /* 44px: the minimum comfortable touch target (WCAG 2.5.8,
                   Apple HIG). This is the primary navigation control on a
                   phone and was 36px. */
                className="relative flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/[0.07] backdrop-blur-md transition hover:border-white/50 md:hidden"
              >
                <span
                  className={`absolute block h-[1.5px] w-[18px] origin-center rounded-full bg-white transition-all duration-300 ease-in-out ${
                    menuOpen ? 'rotate-45' : '-translate-y-[5px]'
                  }`}
                />
                <span
                  className={`absolute block h-[1.5px] w-[18px] origin-center rounded-full bg-white transition-all duration-300 ease-in-out ${
                    menuOpen ? 'scale-x-0 opacity-0' : ''
                  }`}
                />
                <span
                  className={`absolute block h-[1.5px] w-[18px] origin-center rounded-full bg-white transition-all duration-300 ease-in-out ${
                    menuOpen ? '-rotate-45' : 'translate-y-[5px]'
                  }`}
                />
              </button>
            </div>
          </GlassNavbar>
        </div>
      </header>

      {/* Mobile full-screen overlay */}
      {visible && (
        <div
          id="mobile-menu"
          ref={menuRef}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          className="fixed inset-0 z-40 flex flex-col md:hidden"
        >
          <div
            data-menu-panel
            className="flex flex-1 flex-col"
            style={{ background: 'rgba(0, 0, 0, 0.97)', backdropFilter: 'blur(24px)' }}
          >
            <div className="flex flex-1 flex-col items-center justify-center gap-0 px-8 pt-16">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={close}
                  data-menu-item
                  className="w-full border-b border-white/[0.08] py-6 text-center font-heading text-[1.6rem] font-medium tracking-wide text-white/85 transition-colors duration-200 active:text-white"
                >
                  {item.label}
                </a>
              ))}
              <div data-menu-item className="mt-10">
                <GlassButton
                  as="a"
                  href="#contact"
                  onClick={close}
                  variant="primary"
                  className="px-10 py-3.5 text-sm uppercase tracking-[0.22em]"
                >
                  Contact
                </GlassButton>
              </div>
            </div>

          </div>
        </div>
      )}
    </>
  );
}
