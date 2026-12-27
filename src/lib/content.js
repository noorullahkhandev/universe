export function contentHref(type, slug) {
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

export function contentLabel(type) {
  return type.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}