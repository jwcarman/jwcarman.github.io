import { describe, expect, it, vi } from 'vitest';
import { latestNpmVersion, npmLatestUrl, npmPage, parsePackageName } from '../../src/lib/npm';

const REGISTRY = 'https://registry.npmjs.org';

describe('parsePackageName', () => {
  it('accepts a scoped package', () => {
    expect(parsePackageName('@jwcarman/a2ui-chakra')).toBe('@jwcarman/a2ui-chakra');
  });
  it('accepts an unscoped package', () => {
    expect(parsePackageName('left-pad')).toBe('left-pad');
  });
  it('rejects a URL', () => {
    expect(() => parsePackageName('https://www.npmjs.com/package/left-pad')).toThrow('npm package name');
  });
});

describe('npm addresses', () => {
  it('links the package page', () => {
    expect(npmPage('@jwcarman/a2ui-chakra')).toBe('https://www.npmjs.com/package/@jwcarman/a2ui-chakra');
  });
  it('asks the registry for the latest version, with the scope slash encoded', () => {
    expect(npmLatestUrl(`${REGISTRY}/`, '@jwcarman/a2ui-chakra')).toBe(`${REGISTRY}/@jwcarman%2fa2ui-chakra/latest`);
  });
});

describe('latestNpmVersion', () => {
  it('returns the version the registry tags latest', async () => {
    const fetcher = vi.fn(async () => Response.json({ name: '@jwcarman/a2ui-chakra', version: '0.6.0' }));
    expect(await latestNpmVersion('@jwcarman/a2ui-chakra', { base: REGISTRY, fetcher })).toBe('0.6.0');
  });
  it('returns nothing, with a warning, when the package is missing', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const fetcher = async () => new Response('', { status: 404 });
    expect(await latestNpmVersion('@jwcarman/nope', { base: REGISTRY, fetcher })).toBeUndefined();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('@jwcarman/nope'));
    warn.mockRestore();
  });
  it('returns nothing, with a warning, when the registry cannot be reached', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const fetcher = async () => {
      throw new TypeError('fetch failed');
    };
    expect(await latestNpmVersion('left-pad', { base: REGISTRY, fetcher })).toBeUndefined();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('fetch failed'));
    warn.mockRestore();
  });
});
