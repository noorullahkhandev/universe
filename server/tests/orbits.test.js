import test from 'node:test';
import assert from 'node:assert/strict';
import { elementEpoch, positionAt, groundTrack } from '../services/orbitTracking.js';

function sampleElements(date = new Date()) {
  return {
    OBJECT_NAME: 'ISS (ZARYA)', OBJECT_ID: '1998-067A', EPOCH: date.toISOString().replace('Z', ''),
    MEAN_MOTION: 15.49851344, ECCENTRICITY: 0.0007188, INCLINATION: 51.6309,
    RA_OF_ASC_NODE: 137.3474, ARG_OF_PERICENTER: 122.0842, MEAN_ANOMALY: 238.0845,
    EPHEMERIS_TYPE: 0, CLASSIFICATION_TYPE: 'U', NORAD_CAT_ID: 25544, ELEMENT_SET_NO: 999,
    REV_AT_EPOCH: 59940, BSTAR: 0.00012971, MEAN_MOTION_DOT: 0.00006918, MEAN_MOTION_DDOT: 0,
  };
}

test('current orbital elements produce plausible geodetic coordinates', () => {
  const now = new Date();
  const elements = sampleElements(now);
  const point = positionAt(elements, now);
  assert.ok(point);
  assert.ok(point.latitude >= -90 && point.latitude <= 90);
  assert.ok(point.longitude >= -180 && point.longitude <= 180);
  assert.ok(point.altitudeKm > 200 && point.altitudeKm < 650);
  assert.ok(point.velocityKmh > 20000 && point.velocityKmh < 34000);
  assert.equal(elementEpoch(elements).toISOString(), now.toISOString());
});

test('stale or invalid orbital elements never produce a map position', () => {
  assert.equal(positionAt(sampleElements(new Date('2021-01-01T00:00:00Z')), new Date()), null);
  assert.equal(positionAt({ ...sampleElements(), EPOCH: 'not-a-date' }, new Date()), null);
  assert.equal(positionAt({ ...sampleElements(), MEAN_MOTION: 0 }, new Date()), null);
});

test('ground track avoids map-wide lines across the date line', () => {
  const segments = groundTrack(sampleElements(), new Date());
  assert.ok(segments.length > 0);
  for (const segment of segments) {
    for (let index = 1; index < segment.length; index += 1) {
      assert.ok(Math.abs(segment[index][1] - segment[index - 1][1]) <= 180);
    }
  }
});