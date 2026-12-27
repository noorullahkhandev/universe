// Centralized image references make it easy to replace remote assets with local files or API results later.
export const media = {
  hero: '/images/hero-earth.jpg',
  blackHole: '/images/black-hole.jpg',
  galaxy: '/images/galaxy.jpg',
  telescope: '/images/telescope.jpg',
  moon: 'https://images.pexels.com/photos/6702398/pexels-photo-6702398.jpeg?auto=compress&cs=tinysrgb&w=900',
  sun: 'https://images.pexels.com/photos/16805516/pexels-photo-16805516.png?auto=compress&cs=tinysrgb&w=900',
  astronaut: 'https://images.pexels.com/photos/39483014/pexels-photo-39483014.jpeg?auto=compress&cs=tinysrgb&w=900',
  nebula: 'https://images.pexels.com/photos/34180946/pexels-photo-34180946.jpeg?auto=compress&cs=tinysrgb&w=1200',
  marsSurface: '/images/mars-rover.jpg',
};

const planetFiles = {
  mercury: 'Mercury in color - Prockter07 centered.jpg',
  venus: 'Galileo Venus global view.jpg',
  earth: 'The Earth seen from Apollo 17.jpg',
  mars: 'MARS-Viking.jpg',
  jupiter: 'Jupiter.jpg',
  saturn: 'Natural color global view of Saturn and its rings.jpg',
  uranus: 'Uranus2.jpg',
  neptune: 'Neptune.jpg',
};

export const planetImage = (name) => {
  const filename = planetFiles[name.toLowerCase()];
  return filename ? `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(filename)}?width=800` : null;
};