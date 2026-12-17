// Builds a throwaway copy of the site with the test fixture posts added, then serves it.
// Usage: node tests/e2e/serve-fixture-site.mjs <port> <include-future: true|false>
import { spawn } from 'node:child_process';
import { cpSync, mkdtempSync, symlinkSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { preview } from 'vite';

const [port, includeFuture] = process.argv.slice(2);
const root = resolve(import.meta.dirname, '..', '..');
const skipped = new Set(['node_modules', 'dist', '.git', '.astro', '.superpowers', 'test-results', 'playwright-report']);
const dir = mkdtempSync(join(tmpdir(), 'jwcarman-org-e2e-'));

cpSync(root, dir, { recursive: true, filter: (source) => !skipped.has(basename(source)) });
symlinkSync(join(root, 'node_modules'), join(dir, 'node_modules'));
cpSync(join(root, 'tests', 'fixtures', 'writing'), join(dir, 'src', 'content', 'writing'), { recursive: true });

// A stand-in for Maven Central and the npm registry: who's starter is at 9.9.9 and a2ui-chakra
// at 9.8.7; every other artifact and package is missing.
const central = createServer((request, response) => {
  if (request.url === '/@jwcarman%2fa2ui-chakra/latest') {
    response.setHeader('Content-Type', 'application/json');
    response.end(JSON.stringify({ name: '@jwcarman/a2ui-chakra', version: '9.8.7' }));
  } else if (request.url === '/org/jwcarman/who/who-spring-boot-starter/maven-metadata.xml') {
    response.end('<metadata><versioning><release>9.9.9</release></versioning></metadata>');
  } else {
    response.statusCode = 404;
    response.end();
  }
});
await new Promise((ready) => central.listen(0, '127.0.0.1', ready));

const status = await new Promise((done) => {
  spawn('npx', ['astro', 'build'], {
    cwd: dir,
    stdio: 'inherit',
    env: {
      ...process.env,
      INCLUDE_FUTURE_POSTS: includeFuture,
      ANALYTICS: 'off',
      MAVEN_CENTRAL_URL: `http://127.0.0.1:${central.address().port}`,
      NPM_REGISTRY_URL: `http://127.0.0.1:${central.address().port}`,
    },
  }).on('close', done);
});
central.close();
if (status !== 0) {
  process.exit(status ?? 1);
}

await preview({ root: dir, appType: 'mpa', preview: { port: Number(port), strictPort: true }, build: { outDir: join(dir, 'dist') } });
