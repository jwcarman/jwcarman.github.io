import { describe, expect, it, vi } from 'vitest';
import { artifactPage, latestRelease, metadataUrl, parseCoordinate, releaseFrom } from '../../src/lib/maven';

const who = parseCoordinate('org.jwcarman.who:who-spring-boot-starter');
const BASE = 'https://repo1.maven.org/maven2';

describe('parseCoordinate', () => {
  it('splits a group and an artifact', () => {
    expect(who).toEqual({ group: 'org.jwcarman.who', artifact: 'who-spring-boot-starter' });
  });
  it('rejects anything that is not group:artifact', () => {
    expect(() => parseCoordinate('org.jwcarman.who')).toThrow('group:artifact');
  });
});

describe('Maven Central addresses', () => {
  it('links the artifact page', () => {
    expect(artifactPage(who)).toBe('https://central.sonatype.com/artifact/org.jwcarman.who/who-spring-boot-starter');
  });
  it('finds the metadata under the group path', () => {
    expect(metadataUrl(`${BASE}/`, who)).toBe(`${BASE}/org/jwcarman/who/who-spring-boot-starter/maven-metadata.xml`);
  });
});

describe('releaseFrom', () => {
  it('reads the release version', () => {
    expect(releaseFrom('<metadata><versioning><latest>0.27.0-SNAPSHOT</latest><release>0.26.0</release></versioning></metadata>')).toBe('0.26.0');
  });
  it('falls back to the last listed version without a release element', () => {
    expect(releaseFrom('<versions><version>0.1.0</version><version>0.2.0</version></versions>')).toBe('0.2.0');
  });
  it('finds nothing in an empty document', () => {
    expect(releaseFrom('<metadata/>')).toBeUndefined();
  });
});

describe('latestRelease', () => {
  const quiet = () => vi.spyOn(console, 'warn').mockImplementation(() => undefined);

  it('returns the version Maven Central lists', async () => {
    const fetcher = vi.fn(async () => new Response('<release>0.26.0</release>'));
    expect(await latestRelease(who, { base: BASE, fetcher })).toBe('0.26.0');
    expect(fetcher).toHaveBeenCalledWith(`${BASE}/org/jwcarman/who/who-spring-boot-starter/maven-metadata.xml`, expect.anything());
  });
  it('returns nothing, with a warning, when the artifact is missing', async () => {
    const warn = quiet();
    expect(await latestRelease(who, { base: BASE, fetcher: async () => new Response('', { status: 404 }) })).toBeUndefined();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('who-spring-boot-starter'));
    warn.mockRestore();
  });
  it('returns nothing, with a warning, when Maven Central cannot be reached', async () => {
    const warn = quiet();
    const fetcher = async () => {
      throw new TypeError('fetch failed');
    };
    expect(await latestRelease(who, { base: BASE, fetcher })).toBeUndefined();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('fetch failed'));
    warn.mockRestore();
  });
});
