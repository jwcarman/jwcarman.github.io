/** A Maven artifact, written in project cards as "group:artifact". */
export interface MavenCoordinate {
  readonly group: string;
  readonly artifact: string;
}

export const MAVEN_CENTRAL = 'https://repo1.maven.org/maven2';

const COORDINATE = /^([\w.-]+):([\w.-]+)$/;

export function parseCoordinate(text: string): MavenCoordinate {
  const match = COORDINATE.exec(text);
  if (!match) {
    throw new Error(`Expected a Maven coordinate as group:artifact, got "${text}"`);
  }
  return { group: match[1], artifact: match[2] };
}

/** The artifact's page on Maven Central, for people. */
export function artifactPage({ group, artifact }: MavenCoordinate): string {
  return `https://central.sonatype.com/artifact/${group}/${artifact}`;
}

/** The artifact's maven-metadata.xml in a Maven repository. */
export function metadataUrl(base: string, { group, artifact }: MavenCoordinate): string {
  return `${base.replace(/\/$/, '')}/${group.replaceAll('.', '/')}/${artifact}/maven-metadata.xml`;
}

/** The released version in maven-metadata.xml: its release element, else the last version listed. */
export function releaseFrom(xml: string): string | undefined {
  const release = /<release>\s*([^<\s]+)\s*<\/release>/.exec(xml);
  if (release) {
    return release[1];
  }
  const versions = [...xml.matchAll(/<version>\s*([^<\s]+)\s*<\/version>/g)];
  return versions.at(-1)?.[1];
}

export interface LookupOptions {
  readonly base: string;
  readonly fetcher?: (url: string, init: RequestInit) => Promise<Response>;
  readonly timeoutMs?: number;
}

/**
 * The latest release of an artifact, or undefined when the repository has none or cannot be
 * reached. A failed lookup only warns, so Maven Central being down never stops a deploy.
 */
export async function latestRelease(coordinate: MavenCoordinate, options: LookupOptions): Promise<string | undefined> {
  const { base, fetcher = fetch, timeoutMs = 10_000 } = options;
  const url = metadataUrl(base, coordinate);
  const name = `${coordinate.group}:${coordinate.artifact}`;
  try {
    const response = await fetcher(url, { signal: AbortSignal.timeout(timeoutMs) });
    if (!response.ok) {
      console.warn(`Maven Central has no version for ${name} (HTTP ${response.status} from ${url})`);
      return undefined;
    }
    return releaseFrom(await response.text());
  } catch (error) {
    console.warn(`Could not look up ${name} on Maven Central: ${error instanceof Error ? error.message : String(error)}`);
    return undefined;
  }
}

const lookups = new Map<string, Promise<string | undefined>>();

/**
 * The version the site shows for an artifact, looked up once per build. MAVEN_CENTRAL_URL points
 * the lookups at another repository (the end-to-end tests use a stand-in); "off" skips them.
 */
export function centralVersion(coordinate: MavenCoordinate): Promise<string | undefined> {
  const base = process.env.MAVEN_CENTRAL_URL ?? MAVEN_CENTRAL;
  if (base === 'off') {
    return Promise.resolve(undefined);
  }
  const key = `${coordinate.group}:${coordinate.artifact}`;
  let lookup = lookups.get(key);
  if (!lookup) {
    lookup = latestRelease(coordinate, { base });
    lookups.set(key, lookup);
  }
  return lookup;
}
