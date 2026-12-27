import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';
import './globals.css';
import MotionProvider from '../components/MotionProvider';
import { GlassFilterDefs } from '../components/LiquidGlass';
import PageTransition from '../components/PageTransition';
import SmoothScroll from '../components/SmoothScroll';
import ScrollProgress from '../components/ScrollProgress';
import BackToTop from '../components/BackToTop';
import Preloader from '../components/Preloader';
import Cursor from '../components/Cursor';
import ContourField from '../components/ContourField';

/**
 * Runs before the browser paints anything, which is the only reason it is
 * inline rather than a module.
 *
 * `js` unlocks every pre-animation hidden state in motion.css. Gating on it
 * means a visitor without JavaScript gets the finished page rather than a set
 * of sections waiting at `opacity: 0` for code that will never run.
 *
 * `intro-done` skips the loader for a repeat visit in the same session, and for
 * anyone who has asked for reduced motion. Deciding here rather than in a React
 * effect is what makes it a skip instead of a flash: by the time a component
 * could make this call, the loader has already been painted.
 *
 * Everything is wrapped because `sessionStorage` throws outright in some
 * privacy modes, and the failure mode has to be "no loader", never "no page".
 */
const bootScript = `(function(){var d=document.documentElement;try{d.classList.add('js');var seen=sessionStorage.getItem('sk-intro');var calm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(seen||calm){d.classList.add('intro-done')}}catch(e){d.classList.add('js','intro-done')}})();`;

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://saitejakolan.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: 'Saiteja Kolan — Design, 3D & Motion',
    template: '%s | Saiteja Kolan',
  },
  description:
    'Designer and developer in Hyderabad: product design and development, brand identity, 3D visualization and motion design, each with a case study and a film.',
  alternates: { canonical: '/' },
  keywords: [
    'Saiteja Kolan',
    'product development',
    'digital design',
    'motion design',
    'React',
    'FastAPI',
    'freelance designer',
    '3D visualizer',
    'brand identity',
    'logo design',
    'architectural visualization',
    'print design',
    'Hyderabad',
    'interior rendering',
  ],
  authors: [{ name: 'Saiteja Kolan', url: BASE_URL }],
  openGraph: {
    title: 'Saiteja Kolan — Design, 3D & Motion',
    description:
      'I design, visualize and build digital products. Creative technology, product development, digital design, 3D visualization and motion design, from Hyderabad.',
    url: BASE_URL,
    type: 'website',
    locale: 'en_US',
    siteName: 'Saiteja Kolan',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Saiteja Kolan — Design, 3D & Motion',
    description:
      'I design, visualize and build digital products. Creative technology, product development, digital design, 3D visualization and motion design.',
    creator: '@saitejakolan',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#050505',
};

const personSchema = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Saiteja Kolan',
  jobTitle: 'Designer and Developer',
  url: BASE_URL,
  email: 'kolansaiteja15@gmail.com',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Hyderabad',
    addressCountry: 'IN',
  },
  knowsAbout: [
    'Creative Technology',
    'Product Development',
    'Digital Design',
    'Web Application Development',
    'Brand Identity',
    'Logo Design',
    'Print Design',
    '3D Visualization',
    'Architectural Rendering',
    'Motion Design',
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://api.fontshare.com" />
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=general-sans@400,500,600,700&display=swap"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
      </head>
      <body>
        <a
          href="#main-content"
          data-native-cursor
          className="fixed left-4 top-4 z-[999] -translate-y-20 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-ink transition-transform focus:translate-y-0 focus:outline-none"
        >
          Skip to main content
        </a>
        {/* SVG filter defs for the glass refraction — mounted once per document. */}
        <GlassFilterDefs />
        <MotionProvider>
          <ContourField />
          <Preloader />
          <ScrollProgress />
          <SmoothScroll />
          <BackToTop />
          <Cursor />
          <div className="mt-page">
            <PageTransition>{children}</PageTransition>
          </div>
        </MotionProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
