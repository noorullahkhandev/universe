import { planets, sun } from '../src/data/planets.js';
import { moons } from '../src/data/moons.js';
import { satelliteTypes, orbitBands, satelliteSteps } from '../src/data/satellites.js';
import { stars, starStages } from '../src/data/stars.js';
import { galaxies, galaxyTypes } from '../src/data/galaxies.js';
import { missions } from '../src/data/missions.js';
import { astronauts } from '../src/data/astronauts.js';
import { discoveries } from '../src/data/discoveries.js';
import { equations } from '../src/data/equations.js';
import { news } from '../src/data/news.js';
import { universeTopics, cosmicTimeline } from '../src/data/universe.js';
import { blackHoleTopics, blackHoleTypes, famousBlackHoles } from '../src/data/blackholes.js';

export const seedCatalog = {
  planets, moons, satellites: satelliteTypes, stars, galaxies, missions,
  astronauts, discoveries, equations, news,
  'solar-bodies': [sun],
  'satellite-orbits': orbitBands, 'satellite-steps': satelliteSteps,
  'star-stages': starStages, 'galaxy-types': galaxyTypes,
  'universe-topics': universeTopics,
  'cosmic-timeline': cosmicTimeline,
  'blackhole-topics': blackHoleTopics,
  'blackhole-types': blackHoleTypes,
  'famous-blackholes': famousBlackHoles,
};

export const contentTypes = Object.keys(seedCatalog);

export function isContentType(type) {
  return Object.hasOwn(seedCatalog, type);
}

export function slugify(value) {
  return String(value).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function contentSummary(item) {
  return item.description || item.summary || item.purpose || item.achievement || item.detail || '';
}

export function hrefFor(type, slug) {
  if (type === 'planets') return `/planets/${slug}`;
  if (type === 'news') return `/news?article=${encodeURIComponent(slug)}`;
  if (type === 'solar-bodies') return '/solar-system';
  if (type.startsWith('satellite')) return '/satellites';
  if (type.startsWith('star-')) return '/stars';
  if (type.startsWith('galaxy-')) return '/galaxies';
  if (type.startsWith('blackhole') || type === 'famous-blackholes') return '/black-holes';
  if (type.startsWith('universe') || type === 'cosmic-timeline') return '/universe';
  return `/${type}#${slug}`;
}

export const allowedContentFields = Object.fromEntries(contentTypes.map((type) => [
  type,
  new Set(['id', 'name', 'title', 'description', 'image', 'category', 'purpose', 'summary',
    ...seedCatalog[type].flatMap((item) => Object.keys(item))]),
]));