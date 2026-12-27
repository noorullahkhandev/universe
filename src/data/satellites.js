import { media } from './media.js';

export const satelliteTypes = [
  { id: 'communication', name: 'Communication Satellites', altitude: 'Often geostationary, about 35,786 km', purpose: 'Relay signals for television, internet, and long-distance communications.', example: 'Geostationary communications spacecraft', image: media.telescope, fact: 'A geostationary satellite appears fixed over one point on the equator.' },
  { id: 'weather', name: 'Weather Satellites', altitude: 'Low Earth or geostationary orbit', purpose: 'Observe clouds, storms, temperature, and atmospheric conditions.', example: 'GOES weather satellites', image: media.hero, fact: 'Weather satellites help forecasters track hurricanes and other dangerous storms.' },
  { id: 'navigation', name: 'Navigation Satellites', altitude: 'Medium Earth orbit, around 20,000 km', purpose: 'Broadcast precise time and position signals for global navigation.', example: 'GPS constellation', image: media.galaxy, fact: 'A receiver uses signals from multiple satellites to calculate its position.' },
  { id: 'earth-observation', name: 'Earth Observation Satellites', altitude: 'Usually low Earth orbit', purpose: 'Monitor land, oceans, ice, forests, and natural hazards.', example: 'Landsat series', image: media.hero, fact: 'Landsat has documented changes on Earth for more than five decades.' },
  { id: 'scientific', name: 'Scientific Satellites', altitude: 'Varies by research goal', purpose: 'Measure space weather, Earth systems, or conditions in space.', example: 'Solar Dynamics Observatory', image: media.sun, fact: 'Some scientific spacecraft study the Sun so we can better understand space weather.' },
  { id: 'space-telescopes', name: 'Space Telescopes', altitude: 'Earth orbit or deeper-space positions', purpose: 'Observe the cosmos without much of Earth\'s atmospheric interference.', example: 'Hubble and James Webb', image: media.telescope, fact: 'Webb works near the Sun-Earth L2 point, while Hubble circles Earth.' },
];

export const orbitBands = [
  { name: 'LEO', full: 'Low Earth Orbit', range: 'About 160-2,000 km', description: 'Close enough for detailed Earth observation and crewed stations. Spacecraft move quickly across the sky.' },
  { name: 'MEO', full: 'Medium Earth Orbit', range: 'About 2,000-35,786 km', description: 'A useful region for navigation constellations such as GPS.' },
  { name: 'GEO', full: 'Geostationary Orbit', range: 'About 35,786 km', description: 'Over the equator, a satellite matching Earth\'s rotation appears to stay above one location.' },
];

export const satelliteSteps = [
  { number: '01', title: 'Launch', description: 'A rocket provides the speed needed to place a spacecraft into its planned orbit.' },
  { number: '02', title: 'Orbit', description: 'Gravity bends the satellite\'s path while its forward speed keeps it falling around Earth, not straight down.' },
  { number: '03', title: 'Observe or relay', description: 'Instruments gather information, or antennas receive and retransmit signals.' },
  { number: '04', title: 'Communicate', description: 'Ground stations exchange commands and data with the spacecraft by radio.' },
];