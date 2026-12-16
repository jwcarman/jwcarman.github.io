import { CATEGORIES, type Category, type CategoryId } from './categories';

export interface ProjectLike {
  readonly id: string;
  readonly data: {
    readonly name: string;
    readonly category: CategoryId;
    readonly featured: boolean;
    readonly sort?: number | undefined;
  };
}

export interface ProjectGroup<P extends ProjectLike> {
  readonly category: Category;
  readonly projects: P[];
}

function compareProjects(a: ProjectLike, b: ProjectLike): number {
  if (a.data.featured !== b.data.featured) {
    return a.data.featured ? -1 : 1;
  }
  const sortA = a.data.sort ?? Number.POSITIVE_INFINITY;
  const sortB = b.data.sort ?? Number.POSITIVE_INFINITY;
  if (sortA !== sortB) {
    return sortA - sortB;
  }
  return a.data.name.localeCompare(b.data.name, 'en');
}

export function groupProjects<P extends ProjectLike>(entries: readonly P[]): ProjectGroup<P>[] {
  return CATEGORIES.map((category) => ({
    category,
    projects: entries.filter((entry) => entry.data.category === category.id).sort(compareProjects),
  })).filter((group) => group.projects.length > 0);
}

export function featuredProjects<P extends ProjectLike>(entries: readonly P[]): P[] {
  return entries.filter((entry) => entry.data.featured).sort(compareProjects);
}
