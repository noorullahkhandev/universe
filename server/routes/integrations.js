import { Router } from 'express';
import { ApiError } from '../errors.js';
import { config } from '../config.js';

const router = Router();
const cache = new Map();

async function cachedJson(key, url, ttlMs) {
  const entry = cache.get(key);
  if (entry && entry.expiresAt > Date.now()) return entry.value;
  let response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(8000), headers: { Accept: 'application/json' } });
  } catch {
    throw new ApiError(502, 'EXTERNAL_UNAVAILABLE', 'The external space service is temporarily unavailable.');
  }
  if (!response.ok) throw new ApiError(502, 'EXTERNAL_UNAVAILABLE', 'The external space service is temporarily unavailable.');
  let value;
  try { value = await response.json(); } catch { throw new ApiError(502, 'EXTERNAL_UNAVAILABLE', 'The external service returned an invalid response.'); }
  if (cache.size > 100) cache.clear();
  cache.set(key, { value, expiresAt: Date.now() + ttlMs });
  return value;
}

function safeUrl(value) {
  if (typeof value !== 'string') return '';
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' ? parsed.href : '';
  } catch { return ''; }
}

router.get('/news/live', async (req, res) => {
  const limit = Math.min(12, Math.max(1, Number.parseInt(req.query.limit, 10) || 9));
  const search = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 80) : '';
  const url = new URL('https://api.spaceflightnewsapi.net/v4/articles/');
  url.searchParams.set('limit', String(limit));
  if (search) url.searchParams.set('search', search);
  const payload = await cachedJson(`news:${limit}:${search}`, url, 10 * 60 * 1000);
  const items = Array.isArray(payload.results) ? payload.results.map((article) => ({
    id: String(article.id), title: article.title,
    description: article.summary || '', image: safeUrl(article.image_url),
    source: article.news_site || 'Spaceflight News',
    url: safeUrl(article.url), date: article.published_at,
  })).filter((article) => article.title && article.url) : [];
  res.json({ items, source: 'Spaceflight News API', total: payload.count || items.length });
});

router.get('/nasa/apod', async (req, res) => {
  const date = req.query.date;
  if (date !== undefined) {
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        Number.isNaN(Date.parse(`${date}T00:00:00Z`)) ||
        new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) !== date ||
        date < '1995-06-16' || date > new Date().toISOString().slice(0, 10)) {
      throw new ApiError(400, 'INVALID_DATE', 'Choose a valid date from 1995-06-16 through today.');
    }
  }
  const url = new URL('https://api.nasa.gov/planetary/apod');
  url.searchParams.set('api_key', config.nasaApiKey);
  if (date) url.searchParams.set('date', date);
  const payload = await cachedJson(`apod:${date || 'today'}`, url, 60 * 60 * 1000);
  res.json({
    title: payload.title, date: payload.date, explanation: payload.explanation,
    mediaType: payload.media_type,
    image: payload.media_type === 'image' ? safeUrl(payload.url) : '',
    link: safeUrl(payload.url), copyright: payload.copyright || 'NASA APOD',
  });
});

router.get('/nasa/images', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 80) : '';
  if (q.length < 2) throw new ApiError(400, 'INVALID_SEARCH', 'Enter at least two characters to search NASA images.');
  const requestedLimit = Number.parseInt(req.query.limit, 10);
  const limit = Number.isFinite(requestedLimit) ? Math.min(12, Math.max(2, requestedLimit)) : 12;
  const url = new URL('https://images-api.nasa.gov/search');
  url.searchParams.set('q', q);
  url.searchParams.set('media_type', 'image');
  url.searchParams.set('page_size', String(limit));
  const payload = await cachedJson(`nasa-images:${q.toLowerCase()}:${limit}`, url, 60 * 60 * 1000);
  const items = (payload.collection?.items || []).map((entry) => {
    const id = entry.data?.[0]?.nasa_id;
    const link = entry.links?.find((asset) => asset.render === 'image' && asset.width >= 900 && asset.width <= 2000)
      || entry.links?.find((asset) => asset.rel === 'preview') || entry.links?.[0];
    return {
      id, title: entry.data?.[0]?.title,
      description: entry.data?.[0]?.description?.slice(0, 600) || '',
      image: safeUrl(link?.href), date: entry.data?.[0]?.date_created,
      url: id ? `https://images.nasa.gov/details/${encodeURIComponent(id)}` : '',
    };
  }).filter((item) => item.id && item.image);
  res.json({ items, source: 'NASA Image and Video Library' });
});

export default router;