import { apiRequest } from './api.js';
import { shouldUsePublicFeed, publicFeedReason } from './feedFallback.js';

const NOAA_IMAGE = 'https://cdn.star.nesdis.noaa.gov/GOES19/ABI/FD/GEOCOLOR/1808x1808.jpg';

async function publicFetch(url, options = {}, signal) {
  const controller = new AbortController();
  const abort = () => controller.abort();
  const timeout = window.setTimeout(abort, 9000);
  signal?.addEventListener('abort', abort, { once: true });
  try { return await fetch(url, { ...options, signal: controller.signal }); }
  finally { window.clearTimeout(timeout); signal?.removeEventListener('abort', abort); }
}

export async function loadSatellitePositions(selectedId, signal) {
  try {
    return await apiRequest(`/live/satellites?track=${selectedId}`, { signal, timeoutMs: 18000 });
  } catch (apiError) {
    if (!shouldUsePublicFeed(apiError, signal)) throw apiError;
    try {
      const response = await publicFetch('https://api.wheretheiss.at/v1/satellites/25544', { headers: { Accept: 'application/json' } }, signal);
      if (!response.ok) throw new Error('The public ISS feed is unavailable.');
      const value = await response.json();
      if (![value.latitude, value.longitude, value.altitude, value.velocity, value.timestamp].every(Number.isFinite) ||
          Math.abs(Date.now() - value.timestamp * 1000) > 120000) {
        throw new Error('The public ISS position is not current.');
      }
      return {
        asOf: new Date(value.timestamp * 1000).toISOString(), selectedId: 25544,
        satellites: [{ id: 25544, name: 'International Space Station', category: 'Space stations',
          latitude: value.latitude, longitude: value.longitude, altitudeKm: value.altitude,
          velocityKmh: value.velocity, epoch: new Date(value.timestamp * 1000).toISOString(),
          method: 'Public ISS position feed' }],
        track: [], source: 'Where the ISS at', sourceUrl: 'https://wheretheiss.at/w/developer',
        fallback: true,
        warnings: [`${publicFeedReason(apiError)} Showing only the public ISS feed.`],
        note: 'Direct public ISS position, updated by its provider. To track additional spacecraft and show an orbital path, start the UNIVERSE API with MongoDB, or configure VITE_API_URL to the correct API address.',
      };
    } catch {
      if (signal?.aborted) throw apiError;
      throw new Error('The backend and public ISS feed are unavailable. No satellite location is being displayed.');
    }
  }
}

export async function loadEarthObservation(signal) {
  try {
    return await apiRequest('/live/earth', { signal, timeoutMs: 12000 });
  } catch (apiError) {
    if (!shouldUsePublicFeed(apiError, signal)) throw apiError;
    try {
      const response = await publicFetch(NOAA_IMAGE, { method: 'HEAD', cache: 'no-store' }, signal);
      if (!response.ok) throw new Error('NOAA is unavailable.');
      const lastModified = response.headers.get('last-modified');
      if (!lastModified || Number.isNaN(Date.parse(lastModified))) throw new Error('NOAA image has no timestamp.');
      return {
        image: NOAA_IMAGE, publishedAt: new Date(lastModified).toISOString(), satellite: 'GOES-19',
        product: 'GOES-East full disk GeoColor', coverage: 'Western Hemisphere', source: 'CIRA/NOAA',
        sourceUrl: 'https://star.nesdis.noaa.gov/goes/fulldisk.php?sat=G19', fallback: true,
        note: 'Direct NOAA source. Timestamp is image publication time, not necessarily capture time.',
      };
    } catch {
      if (signal?.aborted) throw apiError;
      throw new Error('The backend and the NOAA imagery service are temporarily unavailable.');
    }
  }
}

export async function loadArchiveImages(query, limit = 8, signal) {
  const q = query.trim().slice(0, 80);
  try {
    return await apiRequest(`/nasa/images?q=${encodeURIComponent(q)}&limit=${limit}`, { signal, timeoutMs: 16000 });
  } catch (apiError) {
    if (!shouldUsePublicFeed(apiError, signal)) throw apiError;
    try {
      const url = new URL('https://images-api.nasa.gov/search');
      url.searchParams.set('q', q);
      url.searchParams.set('media_type', 'image');
      url.searchParams.set('page_size', String(limit));
      const response = await publicFetch(url, { headers: { Accept: 'application/json' } }, signal);
      if (!response.ok) throw new Error('NASA image search is unavailable.');
      const data = await response.json();
      if (!Array.isArray(data.collection?.items)) throw new Error('NASA image search returned invalid data.');
      const items = data.collection.items.map((entry) => {
        const id = entry.data?.[0]?.nasa_id;
        const asset = entry.links?.find((link) => link.render === 'image' && link.width >= 900 && link.width <= 2000)
          || entry.links?.find((link) => link.rel === 'preview');
        return { id, title: entry.data?.[0]?.title, description: entry.data?.[0]?.description?.slice(0, 600) || '',
          image: asset?.href, date: entry.data?.[0]?.date_created,
          url: id ? `https://images.nasa.gov/details/${encodeURIComponent(id)}` : '' };
      }).filter((item) => item.id && item.title && /^https:\/\//.test(item.image || ''));
      return { items, source: 'NASA Image and Video Library (direct)', fallback: true };
    } catch {
      if (signal?.aborted) throw apiError;
      throw new Error('The backend and NASA image archive are unavailable.');
    }
  }
}
