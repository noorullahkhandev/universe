import { planets } from './planets.js';
import { moons } from './moons.js';
import { satelliteTypes } from './satellites.js';
import { stars } from './stars.js';
import { galaxies } from './galaxies.js';
import { missions } from './missions.js';
import { astronauts } from './astronauts.js';
import { discoveries } from './discoveries.js';
import { equations } from './equations.js';
import { blackHoleTopics } from './blackholes.js';
import { universeTopics } from './universe.js';
import { news } from './news.js';
import { media } from './media.js';

// Local fallback index; when the API is online, search results come from MongoDB.
export const searchItems = [
  ...planets.map((item) => ({ id: item.id, name: item.name, category: 'Planets', description: item.description, image: item.image, to: `/planets/${item.id}` })),
  ...moons.map((item) => ({ id: item.id, name: item.name, category: 'Moons', description: item.description, image: item.image, to: `/moons#${item.id}` })),
  ...satelliteTypes.map((item) => ({ id: item.id, name: item.name, category: 'Satellites', description: item.purpose, image: item.image, to: `/satellites#${item.id}` })),
  ...stars.map((item) => ({ id: item.id, name: item.name, category: 'Stars', description: item.description, image: item.image, to: `/stars#${item.id}` })),
  ...galaxies.map((item) => ({ id: item.id, name: item.name, category: 'Galaxies', description: item.description, image: item.image, to: `/galaxies#${item.id}` })),
  ...missions.map((item) => ({ id: item.id, name: item.name, category: 'Missions', description: item.purpose, image: item.image, to: `/missions#${item.id}` })),
  ...astronauts.map((item) => ({ id: item.id, name: item.name, category: 'Astronauts', description: item.achievement, image: item.image, to: `/astronauts#${item.id}` })),
  ...discoveries.map((item) => ({ id: item.id, name: item.title, category: 'Discoveries', description: item.description, image: media.nebula, to: `/discoveries#${item.id}` })),
  ...equations.map((item) => ({ id: item.id, name: item.name, category: 'Equations', description: item.summary, image: media.galaxy, to: `/equations#${item.id}` })),
  ...blackHoleTopics.map((item) => ({ id: item.id, name: item.name, category: 'Black Holes', description: item.description, image: media.blackHole, to: '/black-holes' })),
  ...universeTopics.map((item) => ({ id: item.id, name: item.name, category: 'Universe', description: item.description, image: media.galaxy, to: `/universe#${item.id}` })),
  ...news.map((item) => ({ id: item.id, name: item.title, category: 'News', description: item.description, image: item.image, to: `/news?article=${item.id}` })),
];

export const searchCategories = ['All', 'Planets', 'Moons', 'Satellites', 'Stars', 'Black Holes', 'Galaxies', 'Universe', 'Missions', 'Astronauts', 'Discoveries', 'Equations', 'News'];