/** A package on npm, written in project cards by its name, scoped or not. */
export const NPM_REGISTRY = 'https://registry.npmjs.org';

const PACKAGE_NAME = /^(@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/;

export function parsePackageName(text: string): string {
  if (!PACKAGE_NAME.test(text)) {
    throw new Error(`Expected an npm package name, got "${text}"`);
  }
  return text;
}

/** The package's page on npm, for people. */
export function npmPage(name: string): string {
  return `https://www.npmjs.com/package/${name}`;
}

/** The registry document for the version the package tags latest. */
export function npmLatestUrl(base: string, name: string): string {
  return `${base.replace(/\/$/, '')}/${name.replace('/', '%2f')}/latest`;
}

export interface NpmLookupOptions {
  readonly base: string;
  readonly fetcher?: (url: string, init: RequestInit) => Promise<Response>;
  readonly timeoutMs?: number;
}

/**
 * The version npm tags latest, or undefined when the package is missing or the registry cannot
 * be reached. A failed lookup only warns, so an npm outage never stops a deploy.
 */
export async function latestNpmVersion(name: string, options: NpmLookupOptions): Promise<string | undefined> {
  const { base, fetcher = fetch, timeoutMs = 10_000 } = options;
  const url = npmLatestUrl(base, name);
  try {
    const response = await fetcher(url, { signal: AbortSignal.timeout(timeoutMs) });
    if (!response.ok) {
      console.warn(`npm has no version for ${name} (HTTP ${response.status} from ${url})`);
      return undefined;
    }
    const body: unknown = await response.json();
    const version = typeof body === 'object' && body !== null && 'version' in body ? body.version : undefined;
    return typeof version === 'string' ? version : undefined;
  } catch (error) {
    console.warn(`Could not look up ${name} on npm: ${error instanceof Error ? error.message : String(error)}`);
    return undefined;
  }
}

const lookups = new Map<string, Promise<string | undefined>>();

/**
 * The version the site shows for a package, looked up once per build. NPM_REGISTRY_URL points the
 * lookups at another registry (the end-to-end tests use a stand-in); "off" skips them.
 */
export function npmVersion(name: string): Promise<string | undefined> {
  const base = process.env.NPM_REGISTRY_URL ?? NPM_REGISTRY;
  if (base === 'off') {
    return Promise.resolve(undefined);
  }
  let lookup = lookups.get(name);
  if (!lookup) {
    lookup = latestNpmVersion(name, { base });
    lookups.set(name, lookup);
  }
  return lookup;
}
