import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';

async function loadFeedModule() {
  const result = await build({
    entryPoints: ['src/lib/publicFeeds.js'], bundle: true, write: false,
    platform: 'node', format: 'esm',
    define: { 'import.meta.env.DEV': 'false', 'import.meta.env.VITE_API_URL': '"/api"' },
  });
  const source = result.outputFiles[0].text;
  return import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
}

test('a 404 from the tracking endpoint falls back to the current public ISS position', async () => {
  const originalFetch = globalThis.fetch;
  const originalWindow = globalThis.window;
  globalThis.window = { setTimeout, clearTimeout };
  const timestamp = Math.floor(Date.now() / 1000);
  globalThis.fetch = async (url) => {
    if (String(url).startsWith('/api/live/satellites')) {
      return new Response(JSON.stringify({ error: { code: 'ROUTE_NOT_FOUND', message: 'API route not found.' } }), {
        status: 404, headers: { 'Content-Type': 'application/json' },
      });
    }
    if (String(url).startsWith('https://api.wheretheiss.at/')) {
      return new Response(JSON.stringify({ latitude: -24.07, longitude: -167.25, altitude: 423.6, velocity: 27566.5, timestamp }), {
        status: 200, headers: { 'Content-Type': 'application/json' },
      });
    }
    throw new Error(`Unexpected test URL: ${url}`);
  };
  try {
    const { loadSatellitePositions } = await loadFeedModule();
    const result = await loadSatellitePositions(25544);
    assert.equal(result.fallback, true);
    assert.equal(result.selectedId, 25544);
    assert.equal(result.satellites.length, 1);
    assert.equal(result.satellites[0].name, 'International Space Station');
    assert.match(result.warnings[0], /endpoint is not available/);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
  }
});

test('a 401 from the backend is reported instead of bypassed', async () => {
  const originalFetch = globalThis.fetch;
  const originalWindow = globalThis.window;
  globalThis.window = { setTimeout, clearTimeout };
  globalThis.fetch = async () => new Response(JSON.stringify({ error: { code: 'AUTH_REQUIRED', message: 'Sign in required.' } }), {
    status: 401, headers: { 'Content-Type': 'application/json' },
  });
  try {
    const { loadSatellitePositions } = await loadFeedModule();
    await assert.rejects(() => loadSatellitePositions(25544), /Sign in required/);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
  }
});
