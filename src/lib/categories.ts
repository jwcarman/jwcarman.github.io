export const CATEGORY_IDS = ['spring-boot', 'java', 'agents', 'app-foundations'] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

export interface Category {
  readonly id: CategoryId;
  readonly heading: string;
}

const HEADINGS: Readonly<Record<CategoryId, string>> = {
  'spring-boot': 'Spring Boot',
  java: 'Java libraries',
  agents: 'Agents & A2UI',
  'app-foundations': 'App foundations',
};

export const CATEGORIES: readonly Category[] = CATEGORY_IDS.map((id) => ({ id, heading: HEADINGS[id] }));
