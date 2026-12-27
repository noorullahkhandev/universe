import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../app.js';
import { Meta } from '../models.js';

test('live tracking rejects unknown satellite IDs before contacting providers', async () => {
  const server = app.listen(0);
  try {
    await new Promise((resolve) => server.once('listening', resolve));
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/live/satellites?track=wrong`);
    assert.equal(response.status, 400);
    assert.equal((await response.json()).error.code, 'INVALID_SATELLITE');
  } finally { await new Promise((resolve) => server.close(resolve)); }
});

test('NOAA metadata is returned with a real observation time', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (url, options) => String(url).includes('cdn.star.nesdis.noaa.gov')
    ? Promise.resolve(new Response(null, { status: 200, headers: { 'Last-Modified': 'Sun, 13 Dec 2026 03:44:00 GMT' } }))
    : originalFetch(url, options);
  const server = app.listen(0);
  try {
    await new Promise((resolve) => server.once('listening', resolve));
    const response = await originalFetch(`http://127.0.0.1:${server.address().port}/api/live/earth`);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.satellite, 'GOES-19');
    assert.equal(body.publishedAt, '2026-12-13T03:44:00.000Z');
    assert.match(body.image, /^https:\/\/cdn\.star\.nesdis\.noaa\.gov\//);
  } finally {
    globalThis.fetch = originalFetch;
    await new Promise((resolve) => server.close(resolve));
  }
});

test('tracking route propagates cached orbital records into map coordinates', async () => {
  const originalFetch = globalThis.fetch;
  const originalFind = Meta.findOne;
  const originalUpdate = Meta.updateOne;
  Meta.findOne = () => ({ lean: async () => null });
  Meta.updateOne = async () => ({ acknowledged: true });
  globalThis.fetch = (url, options) => {
    if (String(url).startsWith('https://celestrak.org/')) {
      const group = new URL(url).searchParams.get('GROUP');
      const id = group === 'STATIONS' ? 25544 : group === 'SCIENCE' ? 20580 : 43013;
      const record = {
        OBJECT_NAME: group === 'STATIONS' ? 'ISS (ZARYA)' : group === 'SCIENCE' ? 'HST' : 'NOAA 20',
        OBJECT_ID: '1998-067A', EPOCH: new Date().toISOString().replace('Z', ''),
        MEAN_MOTION: 15.49851344, ECCENTRICITY: 0.0007188, INCLINATION: 51.6309,
        RA_OF_ASC_NODE: 137.3474, ARG_OF_PERICENTER: 122.0842, MEAN_ANOMALY: 238.0845,
        EPHEMERIS_TYPE: 0, CLASSIFICATION_TYPE: 'U', NORAD_CAT_ID: id,
        ELEMENT_SET_NO: 999, REV_AT_EPOCH: 59940, BSTAR: 0.00012971,
        MEAN_MOTION_DOT: 0.00006918, MEAN_MOTION_DDOT: 0,
      };
      return Promise.resolve(new Response(JSON.stringify([record]), {
        status: 200, headers: { 'Content-Type': 'application/json' },
      }));
    }
    return originalFetch(url, options);
  };
  const server = app.listen(0);
  try {
    await new Promise((resolve) => server.once('listening', resolve));
    const response = await originalFetch(`http://127.0.0.1:${server.address().port}/api/live/satellites?track=25544`);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.selectedId, 25544);
    assert.equal(body.satellites.length, 3);
    assert.ok(body.satellites.every((item) => Number.isFinite(item.latitude) && Number.isFinite(item.longitude)));
    assert.ok(body.track.length > 0);
    assert.equal(body.source, 'CelesTrak / SGP4');
  } finally {
    globalThis.fetch = originalFetch;
    Meta.findOne = originalFind;
    Meta.updateOne = originalUpdate;
    await new Promise((resolve) => server.close(resolve));
  }
});