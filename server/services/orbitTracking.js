import { degreesLat, degreesLong, eciToGeodetic, gstime, json2satrec, propagate } from 'satellite.js';
import { Meta } from '../models.js';
import { ApiError } from '../errors.js';

const TWO_HOURS = 2 * 60 * 60 * 1000;
const MAX_ELEMENT_AGE = 3 * 24 * 60 * 60 * 1000;
const groups = [
  { key: 'STATIONS', category: 'Space stations', ids: [25544, 48274] },
  { key: 'SCIENCE', category: 'Observatories', ids: [20580] },
  { key: 'WEATHER', category: 'Weather satellites', ids: [43013, 54234] },
];

const cachedGroups = new Map();
const pendingGroups = new Map();
let issFallback = { value: null, until: 0 };

export function elementEpoch(record) {
  if (!record?.EPOCH || typeof record.EPOCH !== 'string') return null;
  const raw = /(?:Z|[+-]\d\d:\d\d)$/.test(record.EPOCH) ? record.EPOCH : `${record.EPOCH}Z`;
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function positionAt(record, date) {
  const epoch = elementEpoch(record);
  if (!epoch || Math.abs(date.getTime() - epoch.getTime()) > MAX_ELEMENT_AGE) return null;
  try {
    const satellite = json2satrec(record);
    const state = propagate(satellite, date);
    if (!state?.position || !state.velocity) return null;
    const geo = eciToGeodetic(state.position, gstime(date));
    const latitude = degreesLat(geo.latitude);
    const longitude = degreesLong(geo.longitude);
    const altitudeKm = geo.height;
    const velocityKmh = Math.hypot(state.velocity.x, state.velocity.y, state.velocity.z) * 3600;
    if (![latitude, longitude, altitudeKm, velocityKmh].every(Number.isFinite)) return null;
    return { latitude, longitude, altitudeKm, velocityKmh };
  } catch {
    return null;
  }
}

// Split at the date line so Leaflet does not draw an orbit across the entire map.
export function groundTrack(record, date, minutes = 45) {
  const segments = [];
  let current = [];
  for (let offset = -minutes; offset <= minutes; offset += 3) {
    const point = positionAt(record, new Date(date.getTime() + offset * 60_000));
    if (!point) continue;
    if (current.length && Math.abs(current.at(-1)[1] - point.longitude) > 180) {
      if (current.length > 1) segments.push(current);
      current = [];
    }
    current.push([point.latitude, point.longitude]);
  }
  if (current.length > 1) segments.push(current);
  return segments;
}

async function fetchGroup(group) {
  const url = `https://celestrak.org/NORAD/elements/gp.php?GROUP=${group.key}&FORMAT=JSON`;
  const response = await fetch(url, { signal: AbortSignal.timeout(9000), headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`CelesTrak returned ${response.status} for ${group.key}`);
  const payload = await response.json();
  if (!Array.isArray(payload)) throw new Error(`CelesTrak returned invalid ${group.key} data`);
  const records = payload.filter((record) => group.ids.includes(record.NORAD_CAT_ID));
  if (!records.length) throw new Error(`No curated satellites found in ${group.key}`);
  const value = { records, fetchedAt: new Date().toISOString() };
  await Meta.updateOne({ key: `orbit:${group.key}` }, { $set: { value } }, { upsert: true });
  return value;
}

async function loadGroup(group) {
  if (pendingGroups.has(group.key)) return pendingGroups.get(group.key);
  const work = (async () => {
    let cached = cachedGroups.get(group.key);
    if (!cached) {
      const stored = await Meta.findOne({ key: `orbit:${group.key}` }).lean();
      cached = stored?.value || null;
      if (cached) cachedGroups.set(group.key, cached);
    }
    const age = cached ? Date.now() - new Date(cached.fetchedAt).getTime() : Infinity;
    if (age < TWO_HOURS || (cached?.retryAfter && Date.now() < cached.retryAfter)) return cached;
    try {
      const updated = await fetchGroup(group);
      cachedGroups.set(group.key, updated);
      return updated;
    } catch (error) {
      // CelesTrak asks clients not to retry a failed query continuously.
      const retryAfter = Date.now() + TWO_HOURS;
      const stopped = {
        records: cached?.records || [], fetchedAt: cached?.fetchedAt || new Date(0).toISOString(),
        retryAfter, warning: `${group.category} orbital elements could not be refreshed.`,
      };
      await Meta.updateOne({ key: `orbit:${group.key}` }, { $set: { value: stopped } }, { upsert: true }).catch(() => {});
      cachedGroups.set(group.key, stopped);
      if (cached?.records?.length && age < MAX_ELEMENT_AGE) {
        return stopped;
      }
      return { records: [], warning: `${group.category} orbit data unavailable: ${error.message}` };
    }
  })();
  pendingGroups.set(group.key, work);
  try { return await work; } finally { pendingGroups.delete(group.key); }
}

async function fallbackIss() {
  if (issFallback.until > Date.now()) return issFallback.value;
  try {
    const response = await fetch('https://api.wheretheiss.at/v1/satellites/25544', {
      signal: AbortSignal.timeout(7000), headers: { Accept: 'application/json' },
    });
    if (!response.ok) throw new Error('ISS position service is unavailable');
    const value = await response.json();
    if (![value.latitude, value.longitude, value.altitude, value.velocity, value.timestamp].every(Number.isFinite) ||
        Math.abs(Date.now() - value.timestamp * 1000) > 120_000) {
      throw new Error('ISS position service returned incomplete data');
    }
    issFallback = {
      value: {
        id: 25544, name: 'International Space Station', category: 'Space stations',
        latitude: value.latitude, longitude: value.longitude,
        altitudeKm: value.altitude, velocityKmh: value.velocity,
        epoch: new Date(value.timestamp * 1000).toISOString(),
        method: 'Latest published ISS position',
      },
      until: Date.now() + 15_000,
    };
    return issFallback.value;
  } catch {
    issFallback.until = Date.now() + 30_000;
    return null;
  }
}

export async function getLiveSatellites(selectedId = 25544, date = new Date()) {
  const results = await Promise.all(groups.map(loadGroup));
  const warnings = results.map((result) => result.warning).filter(Boolean);
  const records = results.flatMap((result, index) => (result.records || []).map((record) => ({
    record, category: groups[index].category,
  })));
  const items = records.map(({ record, category }) => {
    const point = positionAt(record, date);
    if (!point) return null;
    const epoch = elementEpoch(record);
    return {
      id: record.NORAD_CAT_ID,
      name: record.NORAD_CAT_ID === 25544 ? 'International Space Station' :
        record.NORAD_CAT_ID === 20580 ? 'Hubble Space Telescope' :
        record.NORAD_CAT_ID === 48274 ? 'Tiangong Space Station' : record.OBJECT_NAME,
      category, ...point, epoch: epoch.toISOString(),
      elementAgeHours: Math.round(Math.abs(date.getTime() - epoch.getTime()) / 360_000) / 10,
      method: 'SGP4 orbital estimate',
    };
  }).filter(Boolean);

  if (!items.some((item) => item.id === 25544)) {
    const iss = await fallbackIss();
    if (iss) items.unshift(iss);
  }
  if (!items.length) throw new ApiError(502, 'ORBIT_DATA_UNAVAILABLE', 'Current satellite positions are temporarily unavailable. Please try again later.');

  const selected = items.find((item) => item.id === selectedId) || items[0];
  const selectedRecord = records.find(({ record }) => record.NORAD_CAT_ID === selected.id)?.record;
  return {
    asOf: date.toISOString(), selectedId: selected.id, satellites: items,
    track: selectedRecord ? groundTrack(selectedRecord, date) : [],
    source: items.some((item) => item.method === 'SGP4 orbital estimate') ? 'CelesTrak / SGP4' : 'Where the ISS at API',
    sourceUrl: items.some((item) => item.method === 'SGP4 orbital estimate') ? 'https://celestrak.org/NORAD/elements/' : 'https://wheretheiss.at/w/developer',
    warnings,
    note: 'Map positions are estimates from recent orbital elements, not spacecraft telemetry. Do not use for navigation or safety.',
  };
}