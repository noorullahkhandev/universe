import { planets, sun } from './planets.js';
import { moons } from './moons.js';
import { satelliteTypes, orbitBands, satelliteSteps } from './satellites.js';
import { stars, starStages } from './stars.js';
import { galaxies, galaxyTypes } from './galaxies.js';
import { missions } from './missions.js';
import { astronauts } from './astronauts.js';
import { discoveries } from './discoveries.js';
import { equations } from './equations.js';
import { news } from './news.js';
import { universeTopics, cosmicTimeline } from './universe.js';
import { blackHoleTopics, blackHoleTypes, famousBlackHoles } from './blackholes.js';

// Local educational data doubles as a read-only fallback when the API is unavailable.
export const fallbackCatalog = {
  planets, moons, satellites: satelliteTypes, stars, galaxies, missions,
  astronauts, discoveries, equations, news,
  'solar-bodies': [sun], 'universe-topics': universeTopics,
  'satellite-orbits': orbitBands, 'satellite-steps': satelliteSteps,
  'star-stages': starStages, 'galaxy-types': galaxyTypes,
  'cosmic-timeline': cosmicTimeline, 'blackhole-topics': blackHoleTopics,
  'blackhole-types': blackHoleTypes, 'famous-blackholes': famousBlackHoles,
};

export const catalogTypes = Object.keys(fallbackCatalog);