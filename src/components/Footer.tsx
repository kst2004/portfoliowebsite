import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="border-t border-white/10 py-10">
      <div className="page-shell flex flex-col items-center justify-between gap-6 sm:flex-row sm:gap-4">
        <div className="flex flex-col items-center gap-1 sm:items-start">
          <Logo className="h-8 w-auto text-white/80" decorative />
          <p className="text-xs text-white/55">© 2026 Saiteja Kolan. All rights reserved.</p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-x-6 text-xs uppercase tracking-[0.22em] text-white/60">
          {[
            { label: 'All works', href: '/works' },
            { label: 'Case study', href: '/projects/kadhambas' },
            { label: 'Email', href: 'mailto:kolansaiteja15@gmail.com' },
          ].map((link) => (
            <a
              key={link.href}
              href={link.href}
              data-cursor="link"
              className="mt-underline inline-flex min-h-11 items-center transition-colors duration-300 hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
