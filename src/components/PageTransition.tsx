'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { animate } from 'animejs';
import { projectCaseStudies } from '../data/content';
import {
  duration as D,
  ease as E,
  prefersReducedMotion,
  setSharedArrival,
  transition as T,
} from '../motion';

const heroFor = (slug: string) => projectCaseStudies.find((p) => p.slug === slug)?.heroImage;

/** The same URL next/image builds for a full-width hero at desktop density, so
 *  the stand-in image and the real hero share one cache entry. */
const optimised = (src: string) => `/_next/image?url=${encodeURIComponent(src)}&w=1920&q=75`;

type Shared = {
  kind: 'shared';
  key: string;
  overlay: HTMLElement;
  hero: HTMLElement;
  source: HTMLElement;
  timer: number;
};
type Fade = { kind: 'fade'; timer: number };

/** The on-screen element that stands for a project — inside the clicked link if
 *  it has one, otherwise anywhere on the page (the archive's floating preview). */
function findSource(key: string, anchor: Element): HTMLElement | null {
  const selector = `[data-shared-key="${CSS.escape(key)}"]`;
  const inside = anchor.querySelector<HTMLElement>(selector);
  // The link's own image first; if that is hidden at this breakpoint (the
  // archive's inline thumbnails on desktop), anything else standing for it.
  const everywhere = Array.from(document.querySelectorAll<HTMLElement>(selector));
  const candidates = inside ? [inside, ...everywhere.filter((el) => el !== inside)] : everywhere;

  for (const el of candidates) {
    const r = el.getBoundingClientRect();
    if (r.width < 40 || r.height < 40) continue;
    if (r.bottom < 0 || r.top > window.innerHeight || r.right < 0 || r.left > window.innerWidth) continue;
    if (parseFloat(getComputedStyle(el).opacity) < 0.1) continue;
    return el;
  }
  return null;
}

/** A fixed stand-in for the card: a clone of exactly what was on screen, with
 *  the destination hero waiting transparent above it. Cloning rather than
 *  rebuilding means the first frame of the transition is pixel-identical to the
 *  card that was clicked — whatever composition that card was showing. */
function buildOverlay(source: HTMLElement, key: string) {
  const rect = source.getBoundingClientRect();
  const style = getComputedStyle(source);

  const overlay = document.createElement('div');
  overlay.className = 'mt-shared';
  overlay.setAttribute('aria-hidden', 'true');
  Object.assign(overlay.style, {
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    borderRadius: style.borderRadius,
    backgroundColor: style.backgroundColor,
  });

  const clone = source.cloneNode(true) as HTMLElement;
  clone.removeAttribute('data-shared-key');
  clone.removeAttribute('data-motion');
  clone.querySelectorAll('video').forEach((v) => v.remove());
  Object.assign(clone.style, {
    position: 'absolute',
    inset: '0',
    width: '100%',
    height: '100%',
    margin: '0',
    clipPath: 'none',
    opacity: '1',
    transform: 'none',
    visibility: 'visible',
  });
  overlay.appendChild(clone);

  const hero = document.createElement('img');
  hero.className = 'mt-shared__hero';
  hero.alt = '';
  hero.decoding = 'async';
  const src = heroFor(key);
  if (src) hero.src = optimised(src);
  overlay.appendChild(hero);

  document.body.appendChild(overlay);
  return { overlay, hero };
}

/**
 * Route transitions.
 *
 * App Router has no exit hook, so the outgoing half is arranged before
 * navigation: a capture-phase listener claims qualifying link clicks, starts the
 * transition, and hands the URL to the router.
 *
 *   Shared   A project link (`data-shared-link`) clones the card on screen into
 *            a fixed layer, grows it toward the viewport while the case study
 *            loads, then settles it exactly onto the case study's hero frame and
 *            dissolves into the real image beneath. The visitor enters the
 *            project instead of being sent somewhere else.
 *   Fade     Everything else: the page dims out, the next one rises in.
 *
 * Only opacity is ever animated on the page wrapper. A transform there — even
 * the identity one an animation leaves behind — makes it the containing block
 * for every `position: fixed` descendant, and the navbar would scroll away with
 * the page after the first navigation.
 *
 * Back and forward are never intercepted: there is no click to catch. A route
 * change that arrives with nothing pending is a history navigation, and simply
 * fades in. Modified clicks, new tabs, downloads, external and in-page links
 * fall through untouched.
 */
export default function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const contentRef = useRef<HTMLDivElement>(null);
  const pending = useRef<Shared | Fade | null>(null);
  const previousPath = useRef(pathname);

  // ── Outgoing ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const recover = () => {
      const p = pending.current;
      pending.current = null;
      if (contentRef.current) contentRef.current.style.opacity = '';
      if (p?.kind === 'shared') {
        p.overlay.remove();
        p.source.style.visibility = '';
        setSharedArrival(null);
      }
    };

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const anchor = (event.target as Element | null)?.closest?.('a');
      if (!anchor || anchor.hasAttribute('download')) return;
      const target = anchor.getAttribute('target');
      if (target && target !== '_self') return;
      const href = anchor.getAttribute('href');
      if (!href || href.startsWith('#')) return;

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;

      const content = contentRef.current;
      if (!content || pending.current) return;

      event.preventDefault();
      event.stopPropagation();
      const destination = url.pathname + url.search + url.hash;

      const key = anchor.getAttribute('data-shared-link');
      const source = key ? findSource(key, anchor) : null;

      if (key && source) {
        setSharedArrival(key);
        const { overlay, hero } = buildOverlay(source, key);
        source.style.visibility = 'hidden';

        animate(content, { opacity: 0, duration: T.fadeOut, ease: E.in });
        // Heads for the full viewport on a long curve. It is almost always
        // redirected onto the real hero frame well before it gets there — the
        // point is that it is already moving the instant the card is clicked.
        animate(overlay, {
          left: 0,
          top: 0,
          width: window.innerWidth,
          height: window.innerHeight,
          borderRadius: 0,
          duration: T.sharedExpand,
          ease: E.inOut,
        });
        animate(hero, { opacity: 1, duration: 420, delay: 140, ease: E.out });

        pending.current = {
          kind: 'shared',
          key,
          overlay,
          hero,
          source,
          timer: window.setTimeout(recover, T.timeout),
        };
        router.push(destination);
        return;
      }

      pending.current = { kind: 'fade', timer: window.setTimeout(recover, T.timeout) };
      animate(content, {
        opacity: 0,
        duration: T.fadeOut,
        ease: E.in,
        onComplete: () => router.push(destination),
      });
    };

    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [router]);

  // ── Incoming ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;

    const content = contentRef.current;
    const p = pending.current;
    pending.current = null;
    if (p) window.clearTimeout(p.timer);
    if (!content) return;

    const release = () => {
      content.style.opacity = '';
    };

    if (prefersReducedMotion()) {
      release();
      return;
    }

    if (p?.kind === 'shared') {
      // Two frames: one for the new page to commit, one for layout and the
      // router's scroll reset, so the hero frame is measured where it will be.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const target = document.querySelector<HTMLElement>(
            `[data-shared-target="${CSS.escape(p.key)}"]`,
          );
          const finish = () => {
            p.overlay.remove();
            setSharedArrival(null);
            release();
          };

          animate(content, {
            opacity: [0, 1],
            duration: T.sharedSettle,
            delay: T.sharedSettle * 0.3,
            ease: E.out,
          });

          if (!target) {
            animate(p.overlay, { opacity: 0, duration: T.sharedFade, ease: E.out, onComplete: finish });
            return;
          }

          const r = target.getBoundingClientRect();
          animate(p.overlay, {
            left: r.left,
            top: r.top,
            width: r.width,
            height: r.height,
            borderRadius: getComputedStyle(target).borderRadius,
            duration: T.sharedSettle,
            ease: E.inOut,
          });
          animate(p.hero, { opacity: 1, duration: T.sharedSettle * 0.6, ease: E.out });
          // Dissolve into the real hero underneath once the two are aligned.
          animate(p.overlay, {
            opacity: 0,
            duration: T.sharedFade,
            delay: T.sharedSettle - 30,
            ease: E.out,
            onComplete: finish,
          });
        }),
      );
      return;
    }

    animate(content, {
      opacity: [0, 1],
      duration: p ? T.fadeIn : D.base,
      ease: E.out,
      onComplete: release,
    });
  }, [pathname]);

  return (
    <div ref={contentRef} className="min-h-screen">
      {children}
    </div>
  );
}
