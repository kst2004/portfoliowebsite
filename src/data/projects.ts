/* ============================================================================
   PROJECTS — the canonical list
   ----------------------------------------------------------------------------
   Every number a visitor sees — "03 / 06" in Selected Works, the archive
   index, the progress dots, "Next project", the "06 projects" counts — is
   derived here from the order of `works` in content.ts. No component counts,
   pads or offsets on its own, so numbering cannot drift between views: add a
   seventh project to content.ts and every view shows "07 / 07"; there is no
   other way for a 07 to appear.
   ========================================================================== */

import { works, type Work } from './content';

const pad = (n: number) => String(n).padStart(2, '0');

export type Project = Work & {
  /** Position in the list, from 0. */
  index: number;
  /** Display number, "01"… */
  number: string;
};

export const projects: Project[] = works.map((work, index) => ({
  ...work,
  index,
  number: pad(index + 1),
}));

export const projectCount = projects.length;

/** The total as displayed — "06". */
export const projectTotal = pad(projectCount);

export function projectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

/** Where a project's page lives. Client work sits under `/works/[slug]`; a
 *  project with its own purpose-built page names it. Every link to a project
 *  goes through here, so a route can change in one place. */
export function projectHref(project: { slug: string; href?: string }): string {
  return project.href ?? `/works/${project.slug}`;
}

/** The lead project: first in the list, and first in the gallery. */
export const featuredProject: Project | undefined = projects.find((p) => p.featured);

export type SelectedProject = Project & {
  /** Position within the Selected Works gallery, from 0. */
  position: number;
};

/** Everything the Selected Works gallery walks through: every project, in list
 *  order, each given the same room. No project is taken out and shown apart. */
export const selectedProjects: SelectedProject[] = projects.map((p, position) => ({ ...p, position }));

export const selectedCount = selectedProjects.length;

/** The project after `slug`, wrapping from the last back to the first. */
export function nextProject(slug: string): Project {
  const current = projectBySlug(slug);
  return projects[((current?.index ?? -1) + 1) % projectCount];
}
