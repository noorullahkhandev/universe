import { planetImage } from './media.js';

export const sun = {
  id: 'sun', name: 'Sun', type: 'Star', color: '#f8b75c',
  description: 'The star at the center of our solar system. Its gravity holds the planets in orbit and its energy powers life on Earth.',
  diameter: '1.39 million km', gravity: '274 m/s²', distance: '0 km',
  orbitalPeriod: 'Orbits the Milky Way in ~230 million years', rotationPeriod: 'About 25 days at the equator',
  temperature: '5,500°C at the surface', moons: '0', atmosphere: 'Hot plasma, mainly hydrogen and helium',
  image: null,
};

export const planets = [
  {
    id: 'mercury', name: 'Mercury', type: 'Terrestrial', order: 1, color: '#cbb9a4', image: planetImage('mercury'),
    tagline: 'The swiftest planet', description: 'Small, cratered Mercury races around the Sun faster than any other planet. With almost no atmosphere to hold heat, its days and nights are dramatically different.',
    distance: '57.9 million km', diameter: '4,879 km', gravity: '3.7 m/s²', orbitalPeriod: '88 Earth days', rotationPeriod: '58.6 Earth days', temperature: '-180°C to 430°C', moons: '0', atmosphere: 'Extremely thin exosphere of oxygen, sodium, hydrogen, helium, and potassium',
    physical: 'Mercury has a large iron-rich core and a heavily cratered rocky surface. Cliffs called scarps formed as the planet cooled and contracted.',
    importance: 'Its unusual orbit helped provide an early test of Einstein\'s general theory of relativity.',
    missionNames: ['Mariner 10', 'MESSENGER', 'BepiColombo'],
    facts: ['A year on Mercury lasts just 88 Earth days.', 'Water ice survives in permanently shadowed polar craters.', 'One solar day, sunrise to sunrise, lasts about 176 Earth days.'],
  },
  {
    id: 'venus', name: 'Venus', type: 'Terrestrial', order: 2, color: '#e4b67b', image: planetImage('venus'),
    tagline: 'Our volcanic neighbor', description: 'Venus is similar to Earth in size, but its thick carbon-dioxide atmosphere creates a runaway greenhouse effect and the hottest surface in the solar system.',
    distance: '108.2 million km', diameter: '12,104 km', gravity: '8.87 m/s²', orbitalPeriod: '225 Earth days', rotationPeriod: '243 Earth days (retrograde)', temperature: 'About 465°C', moons: '0', atmosphere: 'Mostly carbon dioxide with clouds of sulfuric acid',
    physical: 'Volcanic plains cover much of Venus. Its surface pressure is about 92 times that of Earth at sea level.',
    importance: 'Venus helps scientists understand climate change, rocky planets, and how Earth-sized worlds can evolve differently.',
    missionNames: ['Venera', 'Magellan', 'Akatsuki'],
    facts: ['Venus rotates backward compared with most planets.', 'A rotation takes longer than its trip around the Sun.', 'Its clouds reflect so much sunlight that Venus is often the brightest planet in our sky.'],
  },
  {
    id: 'earth', name: 'Earth', type: 'Terrestrial', order: 3, color: '#68b9ec', image: planetImage('earth'),
    tagline: 'Our pale blue home', description: 'Earth is the only world known to support life. Liquid water covers much of its surface, while a protective atmosphere and magnetic field make it a remarkable home.',
    distance: '149.6 million km', diameter: '12,742 km', gravity: '9.81 m/s²', orbitalPeriod: '365.25 days', rotationPeriod: '23 h 56 min', temperature: 'About 15°C average', moons: '1', atmosphere: 'About 78% nitrogen and 21% oxygen',
    physical: 'Earth has a layered interior, moving tectonic plates, liquid oceans, polar ice, and a magnetic field generated in its core.',
    importance: 'Our home provides the benchmark for searching for habitable environments beyond the solar system.',
    missionNames: ['Apollo', 'Landsat', 'International Space Station'],
    facts: ['Earth is the only planet known to have stable liquid oceans on its surface.', 'The Moon helps stabilize Earth\'s axial tilt.', 'Sunlight takes about eight minutes to reach Earth.'],
  },
  {
    id: 'mars', name: 'Mars', type: 'Terrestrial', order: 4, color: '#dc765b', image: planetImage('mars'),
    tagline: 'The red planet', description: 'Mars is a cold desert world with giant volcanoes, deep canyons, and signs that liquid water flowed across its surface long ago.',
    distance: '227.9 million km', diameter: '6,779 km', gravity: '3.71 m/s²', orbitalPeriod: '687 Earth days', rotationPeriod: '24 h 37 min', temperature: 'About -63°C average', moons: '2', atmosphere: 'Thin atmosphere, about 95% carbon dioxide',
    physical: 'Iron oxide gives Mars its red appearance. Olympus Mons is the largest known volcano in the solar system.',
    importance: 'Ancient riverbeds and minerals make Mars a key place to investigate past habitability and planetary climate.',
    missionNames: ['Viking', 'Curiosity', 'Perseverance'],
    facts: ['A Martian day is only about 37 minutes longer than an Earth day.', 'Mars has two small moons: Phobos and Deimos.', 'Evidence shows that water once flowed on its surface.'],
  },
  {
    id: 'jupiter', name: 'Jupiter', type: 'Gas Giant', order: 5, color: '#ddb88f', image: planetImage('jupiter'),
    tagline: 'King of the planets', description: 'Jupiter is the largest planet in our solar system, a world of swirling clouds and powerful storms with a fascinating family of moons.',
    distance: '778.6 million km', diameter: '139,820 km', gravity: '24.79 m/s²', orbitalPeriod: '11.86 Earth years', rotationPeriod: '9 h 56 min', temperature: 'About -110°C at cloud tops', moons: '95+ confirmed*', atmosphere: 'Mostly hydrogen and helium',
    physical: 'Jupiter has no solid surface like Earth. Beneath its clouds, hydrogen is compressed into unusual fluid and metallic states.',
    importance: 'Jupiter preserves clues about early solar-system formation and helps us understand giant planets around other stars.',
    missionNames: ['Voyager', 'Galileo', 'Juno'],
    facts: ['Jupiter has the shortest day of any planet.', 'The Great Red Spot is a long-lived giant storm.', 'Europa, one of its moons, likely has an ocean beneath its ice.'],
  },
  {
    id: 'saturn', name: 'Saturn', type: 'Gas Giant', order: 6, color: '#e9cc97', image: planetImage('saturn'),
    tagline: 'The ringed world', description: 'Saturn is famous for its spectacular rings made mostly of ice particles. Its diverse moons include hazy Titan and ocean-bearing Enceladus.',
    distance: '1.43 billion km', diameter: '116,460 km', gravity: '10.44 m/s²', orbitalPeriod: '29.45 Earth years', rotationPeriod: 'About 10.7 hours', temperature: 'About -140°C at cloud tops', moons: '274+ confirmed*', atmosphere: 'Mostly hydrogen and helium',
    physical: 'Saturn is a gas giant with a low average density. Its rings are broad but surprisingly thin relative to their width.',
    importance: 'Cassini revealed active moon geology, complex rings, and environments that may be suitable for life-related chemistry.',
    missionNames: ['Pioneer 11', 'Voyager', 'Cassini-Huygens'],
    facts: ['Saturn\'s rings are mostly pieces of water ice.', 'Titan has lakes and seas of liquid methane and ethane.', 'Enceladus sprays water-rich plumes from its south pole.'],
  },
  {
    id: 'uranus', name: 'Uranus', type: 'Ice Giant', order: 7, color: '#a4d8e0', image: planetImage('uranus'),
    tagline: 'The sideways planet', description: 'Uranus is a pale blue-green ice giant that rotates nearly on its side, giving it the most extreme seasons of any planet.',
    distance: '2.87 billion km', diameter: '50,724 km', gravity: '8.69 m/s²', orbitalPeriod: '84 Earth years', rotationPeriod: '17 h 14 min (retrograde)', temperature: 'About -195°C at cloud tops', moons: '28 known*', atmosphere: 'Hydrogen, helium, and methane',
    physical: 'Its atmosphere contains methane, which absorbs red light. The planet has dark rings and a deep interior rich in water, ammonia, and methane.',
    importance: 'Studying Uranus can reveal how ice giants form, a common class of planet in our galaxy.',
    missionNames: ['Voyager 2'],
    facts: ['Its axis is tilted about 98 degrees.', 'Voyager 2 is the only spacecraft to have visited Uranus.', 'A Uranian year lasts 84 Earth years.'],
  },
  {
    id: 'neptune', name: 'Neptune', type: 'Ice Giant', order: 8, color: '#548bdf', image: planetImage('neptune'),
    tagline: 'Beyond the blue', description: 'Dark, cold, and swept by powerful winds, Neptune is the most distant of the eight planets and was discovered through mathematical prediction.',
    distance: '4.50 billion km', diameter: '49,244 km', gravity: '11.15 m/s²', orbitalPeriod: '164.8 Earth years', rotationPeriod: '16 h 6 min', temperature: 'About -200°C at cloud tops', moons: '16 known*', atmosphere: 'Hydrogen, helium, and methane',
    physical: 'Methane contributes to its blue color. Neptune has a dynamic atmosphere, faint rings, and a deep, dense interior.',
    importance: 'Neptune shows us how distant ice giants behave and provides context for similar exoplanets.',
    missionNames: ['Voyager 2'],
    facts: ['Neptune was predicted before it was observed.', 'Its winds can exceed 2,000 km/h.', 'Its largest moon, Triton, orbits in the opposite direction to Neptune\'s rotation.'],
  },
];

export const planetTypes = ['All', 'Terrestrial', 'Gas Giant', 'Ice Giant'];