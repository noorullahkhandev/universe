import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import ImageWithFallback from '../common/ImageWithFallback';
import { loadArchiveImages } from '../../lib/publicFeeds';
import { media } from '../../data/media';

export default function NasaImageExplorer({ query }) {
  const requestRef = useRef(null);
  const [items, setItems] = useState([]);
  const [requested, setRequested] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    requestRef.current?.abort();
    setItems([]); setRequested(false); setLoading(false); setError('');
    return () => requestRef.current?.abort();
  }, [query]);
  if (query.trim().length < 2) return null;

  const explore = async () => {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    setLoading(true); setError(''); setRequested(true);
    try {
      const result = await loadArchiveImages(query, 12, controller.signal);
      if (!controller.signal.aborted) setItems(result.items);
    } catch (issue) { if (!controller.signal.aborted) setError(issue.message); }
    finally { if (!controller.signal.aborted) setLoading(false); }
  };

  return <section className="section-space nasa-search-section"><div className="container"><div className="nasa-search-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> NASA IMAGE ARCHIVE</span><h2>See it through NASA's lens.</h2><p>Search real photographs and mission imagery for "{query.trim()}" from NASA's public archive.</p></div><button type="button" className="button button-outline" onClick={explore} disabled={loading}>{loading ? 'Searching NASA...' : requested ? 'Search again' : 'Search NASA imagery'} <ArrowUpRight size={16} /></button></div>
    {error && <p className="action-error" role="alert">{error}</p>}
    {requested && !loading && !error && (items.length ? <div className="nasa-image-grid">{items.map((item) => <a href={`https://images.nasa.gov/details/${encodeURIComponent(item.id)}`} key={item.id} target="_blank" rel="noopener noreferrer" className="nasa-image-item"><ImageWithFallback src={item.image} fallbackSrc={media.galaxy} alt={item.title} /><span><strong>{item.title}</strong><ArrowUpRight size={15} /></span></a>)}</div> : <p className="nasa-search-empty">NASA's archive has no image results for this search.</p>)}
  </div></section>;
}