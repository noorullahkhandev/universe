import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import SearchBar from '../components/common/SearchBar';
import FilterTabs from '../components/common/FilterTabs';
import EmptyState from '../components/common/EmptyState';
import ImageWithFallback from '../components/common/ImageWithFallback';
import NasaImageExplorer from '../components/search/NasaImageExplorer';
import { useCatalogContext } from '../context/CatalogContext';
import { apiRequest } from '../lib/api';
import { searchItems, searchCategories } from '../data/search';
import { media } from '../data/media';

const popularNames = ['Earth', 'Mars', 'Europa', 'James Webb Space Telescope', 'Milky Way', 'Neil Armstrong'];
const categoryTypes = { 'Black Holes': 'blackhole-topics', Universe: 'universe-topics' };

function displayCategory(value) {
  if (value === 'blackhole-topics') return 'Black Holes';
  if (value === 'universe-topics') return 'Universe';
  return value.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function Search() {
  const [params, setParams] = useSearchParams();
  const { connection } = useCatalogContext();
  const [category, setCategory] = useState('All');
  const [remoteResults, setRemoteResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const query = params.get('q') || '';
  const term = query.trim().toLowerCase();

  const localResults = useMemo(() => {
    const matching = term ? searchItems.filter((item) => `${item.name} ${item.category} ${item.description}`.toLowerCase().includes(term)) : searchItems.filter((item) => popularNames.includes(item.name));
    return matching.filter((item) => category === 'All' || item.category === category)
      .sort((a, b) => Number(b.name.toLowerCase().startsWith(term)) - Number(a.name.toLowerCase().startsWith(term)));
  }, [term, category]);

  useEffect(() => {
    setRemoteResults(null);
    if (connection === 'offline') { setLoading(false); return undefined; }
    const controller = new AbortController();
    setLoading(true);
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams();
      if (term) params.set('q', term);
      if (category !== 'All') params.set('category', categoryTypes[category] || category.toLowerCase());
      apiRequest(`/search?${params}`, { signal: controller.signal })
        .then(({ results }) => { if (!controller.signal.aborted) setRemoteResults(results); })
        .catch(() => { if (!controller.signal.aborted) setRemoteResults(null); })
        .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    }, 180);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [term, category, connection]);

  const visible = remoteResults || localResults;
  const updateQuery = (next) => { setParams(next ? { q: next } : {}, { replace: true }); setCategory('All'); };

  return <>
    <PageHeader eyebrow="EVERY ANSWER STARTS WITH A QUESTION" title="Search the cosmos." description="Find worlds, people, missions, discoveries, and the ideas that connect them." image={media.galaxy} imagePosition="71% center" breadcrumb="Search" className="search-page-hero" />
    <section className="section-space search-page-section"><div className="container">
      <div className="search-page-controls"><SearchBar value={query} onChange={updateQuery} placeholder="Try Mars, Europa, gravity, or Webb..." autoFocus /><p>Search planets, moons, satellites, stars, black holes, galaxies, missions, astronauts, discoveries, equations, and news.</p></div>
      <div className="catalog-toolbar search-toolbar"><FilterTabs items={searchCategories} value={category} onChange={setCategory} label="Filter search results by category" /><span>{visible.length} RESULT{visible.length !== 1 ? 'S' : ''}</span></div>
      <h2 className="search-results-heading">{term ? `Results for "${query.trim()}"` : 'Start somewhere fascinating'}</h2>
      {connection === 'offline' && <p className="search-offline-note">Using the built-in explorer index while the API is offline.</p>}
      {loading && <p className="search-loading" role="status">Searching the UNIVERSE library...</p>}
      {visible.length ? <div className="search-results">{visible.map((item) => <Link key={`${item.category}-${item.id}`} to={item.to} className="search-result"><div className="search-result-image"><ImageWithFallback src={item.image} fallbackSrc={media.galaxy} alt={item.name} /></div><div><span className="small-label">{displayCategory(item.category)}</span><h3>{item.name}</h3><p>{item.description}</p></div><ArrowUpRight className="search-result-arrow" size={19} /></Link>)}</div> : !loading && <EmptyState title="No results found" description={term ? `We couldn't find anything matching "${query.trim()}" in this collection. Try a different word or category.` : 'Try searching for a planet, mission, star, or discovery.'} action={<button type="button" className="button button-primary" onClick={() => { updateQuery(''); setCategory('All'); }}>Clear search</button>} />}
    </div></section>
    <NasaImageExplorer query={query} />
  </>;
}