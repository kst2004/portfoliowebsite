import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProjectCaseStudy from '../../../components/ProjectCaseStudy';
import { getProjectCaseStudy, projectCaseStudies } from '../../../data/content';
import { filmFor } from '../../../data/films';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://saitejakolan.vercel.app';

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

  const title = `${project.title} — ${project.category}`;
  const description = project.overview.slice(0, 155);

  return {
    title,
    description,
    alternates: { canonical: `/works/${project.slug}` },
    openGraph: {
      title,
      description,
      images: [
        {
          url: project.heroImage,
          alt: `${project.title} — ${project.category}`,
        },
      ],
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title,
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

  return (
    <>
      {video && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(video) }} />}
      <ProjectCaseStudy key={project.slug} project={project} />
    </>
  );
}
