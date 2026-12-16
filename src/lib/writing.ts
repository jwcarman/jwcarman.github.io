export interface PostLike {
  readonly id: string;
  readonly data: {
    readonly title: string;
    readonly date: Date;
    readonly projects: readonly { readonly id: string }[];
  };
}

const WORDS_PER_MINUTE = 230;
const FENCED_CODE = /^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$/gm;

export function isVisible(date: Date, now: Date, includeFuture: boolean): boolean {
  return includeFuture || date.getTime() <= now.getTime();
}

export function newestFirst<P extends PostLike>(posts: readonly P[]): P[] {
  return [...posts].sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime() || a.data.title.localeCompare(b.data.title, 'en'),
  );
}

export interface FuturePostsEnv {
  readonly DEV: boolean;
  readonly INCLUDE_FUTURE_POSTS?: string | undefined;
}

export function includeFuturePosts(env: FuturePostsEnv): boolean {
  return env.DEV || env.INCLUDE_FUTURE_POSTS === 'true';
}

export function visiblePosts<P extends PostLike>(posts: readonly P[], now: Date = new Date()): P[] {
  const includeFuture = includeFuturePosts({
    DEV: import.meta.env.DEV,
    INCLUDE_FUTURE_POSTS: import.meta.env.INCLUDE_FUTURE_POSTS,
  });
  return newestFirst(posts.filter((post) => isVisible(post.data.date, now, includeFuture)));
}

export function postsAbout<P extends PostLike>(posts: readonly P[], projectId: string, limit = 3): P[] {
  return posts.filter((post) => post.data.projects.some((project) => project.id === projectId)).slice(0, limit);
}

export function readingMinutes(markdown: string): number {
  const words = markdown.replace(FENCED_CODE, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

const DATE_FORMAT = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' });

export function formatDate(date: Date): string {
  return DATE_FORMAT.format(date);
}

/** What the home page needs from a post to choose its lead. */
export interface HomePostLike extends PostLike {
  readonly data: PostLike['data'] & { readonly kind: 'article' | 'note' };
}

export interface HomeLineup<P> {
  readonly lead: P | undefined;
  readonly rest: P[];
}

/**
 * The home page's latest writing: the newest article as the full-width lead (a note never leads),
 * then the next three posts of either kind, newest first.
 */
export function homeLineup<P extends HomePostLike>(posts: readonly P[]): HomeLineup<P> {
  const sorted = newestFirst(posts);
  const lead = sorted.find((post) => post.data.kind === 'article');
  return { lead, rest: sorted.filter((post) => post !== lead).slice(0, 3) };
}
