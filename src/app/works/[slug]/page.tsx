import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProjectCaseStudy from '../../../components/ProjectCaseStudy';
import { getProjectCaseStudy, projectCaseStudies } from '../../../data/content';
import { filmFor } from '../../../data/films';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://saitejakolan.vercel.app';

/** Whole sentences of the overview, up to 160 characters; a lone long first
 *  sentence is cut at a word boundary with an ellipsis rather than mid-word. */
function describe(text: string, max = 160) {
  const sentences = text.match(/[^.!?]+[.!?]+/g) ?? [text];
  let out = '';
  for (const s of sentences) {
    const next = (out + ' ' + s.trim()).trim();
    if (next.length > max) break;
    out = next;
  }
  if (out.length >= 90) return out;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:]$/, '')}…`;
}

/** The first part of a category ('Computer Vision + Full-Stack Development' → 'Computer Vision'),
 *  so titles stay within about 60 characters with the site name appended. */
const shortCategory = (category: string) => category.split(' + ')[0];

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return projectCaseStudies.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectCaseStudy(slug);

  if (!project) {
    return { title: 'Project not found' };
  }

  const short = `${project.title} — ${shortCategory(project.category)}`;
  const title = short.length <= 44 ? short : project.title;
  const shareTitle = `${project.title} — ${project.category}`;
  const description = describe(project.overview);

  return {
    title,
    description,
    alternates: { canonical: `/works/${project.slug}` },
    openGraph: {
      title: shareTitle,
      description,
      images: [
        {
          url: project.heroImage,
          width: 1920,
          height: 1080,
          alt: `${project.title} — ${project.category}`,
        },
      ],
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: shareTitle,
      description,
      images: [project.heroImage],
    },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProjectCaseStudy(slug);

  if (!project) {
    notFound();
  }

  // Keyed so moving from one case study to the next remounts it — otherwise
  // React reuses the component and none of its entrances run again.
  const film = filmFor(project.slug);
  const video = film && {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: `${project.title} — film`,
    description: film.outline,
    thumbnailUrl: `${BASE_URL}${film.poster}`,
    contentUrl: `${BASE_URL}${film.hd}`,
    duration: film.duration,
    uploadDate: '2026-12-18',
  };

  const work = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    genre: project.category,
    url: `${BASE_URL}/works/${project.slug}`,
    description: project.overview,
    image: `${BASE_URL}${project.heroImage}`,
    dateCreated: project.year,
    keywords: project.tools.join(', '),
    creator: { '@type': 'Person', name: 'Saiteja Kolan', url: BASE_URL },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(work) }} />
      {video && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(video) }} />}
      <ProjectCaseStudy key={project.slug} project={project} />
    </>
  );
}
