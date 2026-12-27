import { Router } from 'express';
import { ApiError } from '../errors.js';
import { getLiveSatellites } from '../services/orbitTracking.js';

const router = Router();
const EARTH_IMAGE = 'https://cdn.star.nesdis.noaa.gov/GOES19/ABI/FD/GEOCOLOR/1808x1808.jpg';
let earthCache = { value: null, until: 0 };

router.get('/satellites', async (req, res) => {
  const selected = req.query.track === undefined ? '25544' : req.query.track;
  if (typeof selected !== 'string' || !/^\d{1,9}$/.test(selected)) {
    throw new ApiError(400, 'INVALID_SATELLITE', 'Choose a valid satellite catalog number.');
  }
  const payload = await getLiveSatellites(Number(selected));
  res.set('Cache-Control', 'no-store');
  res.json(payload);
});

router.get('/earth', async (req, res) => {
  if (earthCache.until > Date.now()) return res.json(earthCache.value);
  let response;
  try {
    response = await fetch(EARTH_IMAGE, { method: 'HEAD', signal: AbortSignal.timeout(8000) });
  } catch {
    throw new ApiError(502, 'EARTH_IMAGE_UNAVAILABLE', 'The NOAA satellite image is temporarily unavailable.');
  }
  if (!response.ok) throw new ApiError(502, 'EARTH_IMAGE_UNAVAILABLE', 'The NOAA satellite image is temporarily unavailable.');
  const lastModified = response.headers.get('last-modified');
  const publishedAt = lastModified && !Number.isNaN(Date.parse(lastModified)) ? new Date(lastModified).toISOString() : null;
  if (!publishedAt) throw new ApiError(502, 'EARTH_IMAGE_UNAVAILABLE', 'The NOAA image is missing its publication timestamp.');
  const value = {
    image: EARTH_IMAGE,
    publishedAt, satellite: 'GOES-19', product: 'GOES-East full disk GeoColor',
    coverage: 'Western Hemisphere', source: 'CIRA/NOAA',
    sourceUrl: 'https://star.nesdis.noaa.gov/goes/fulldisk.php?sat=G19',
    note: 'Near-real-time composite. Timestamp is the image file publication time, not necessarily capture time. Nighttime city lights are a static overlay. Not for operational forecasting.',
  };
  earthCache = { value, until: Date.now() + 10 * 60_000 };
  res.set('Cache-Control', 'private, max-age=60');
  res.json(value);
});

export default router;