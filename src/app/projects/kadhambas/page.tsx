import type { Metadata } from 'next';
import KadhambasCaseStudy from '../../../components/kadhambas/KadhambasCaseStudy';
import { film, films, intro } from '../../../data/kadhambas';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://saitejakolan.vercel.app';
const PATH = '/projects/kadhambas';

const title = 'Kadhamba’s Kitchen — Restaurant Ordering';
const shareTitle = 'Kadhamba’s Kitchen — Restaurant Ordering Platform';
const description =
  'Case study: a restaurant ordering platform with QR table ordering, one cart across two kitchens, order tracking and a kitchen display. In service since 2026.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: PATH },
  openGraph: {
    title: shareTitle,
    description,
    url: PATH,
    type: 'article',
    images: [{ url: film.poster, width: 1920, height: 1080, alt: 'A frame from the Kadhamba’s Kitchen film: guests ordering from a phone at their table' }],
    videos: [{ url: `${BASE_URL}${film.sd}`, width: 1280, height: 720, type: 'video/mp4' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: shareTitle,
    description,
    images: [film.poster],
  },
};

const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: 'Kadhamba’s Kitchen — restaurant ordering platform',
    url: `${BASE_URL}${PATH}`,
    description: intro,
    creator: { '@type': 'Person', name: 'Saiteja Kolan', url: BASE_URL },
    dateCreated: '2026-10-24',
    datePublished: '2026-11-24',
    keywords: 'restaurant ordering, QR ordering, React, FastAPI, PostgreSQL, WebSockets',
    image: `${BASE_URL}${film.poster}`,
  },
  ...films.map((item) => ({
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: item.title,
    description: `${item.blurb} A short film about the Kadhamba’s Kitchen ordering platform; its product screens are captures of the running application.`,
    thumbnailUrl: `${BASE_URL}${item.poster}`,
    contentUrl: `${BASE_URL}${item.hd}`,
    uploadDate: '2026-12-17',
    duration: item.duration,
  })),
];

export default function KadhambasPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <KadhambasCaseStudy />
    </>
  );
}
