import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ImageOff } from 'lucide-react';
import { loadArchiveImages } from '../../lib/publicFeeds';
import EmptyState from '../common/EmptyState';

function archiveDate(value) {
  if (!value || Number.isNaN(Date.parse(value))) return 'Date not provided';
  return new Date(value).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function ObservationPanel({ eyebrow = 'FROM THE OBSERVATION ARCHIVE', title = 'See what we have observed.', description, initialQuery, options = [] }) {
  const sectionRef = useRef(null);
  const [inView, setInView] = useState(false);
  const [query, setQuery] = useState(initialQuery);
  const [items, setItems] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [failedImage, setFailedImage] = useState('');

  useEffect(() => { setQuery(initialQuery); }, [initialQuery]);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return undefined;
    if (!('IntersectionObserver' in window)) { setInView(true); return undefined; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setInView(true); observer.disconnect(); }
    }, { rootMargin: '240px' });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || !query?.trim()) return undefined;
    const controller = new AbortController();
    setLoading(true); setItems([]); setSelectedId(null); setFailedImage(''); setError('');
    loadArchiveImages(query, 8, controller.signal)
      .then((result) => { if (!controller.signal.aborted) { setItems(result.items || []); setSelectedId(result.items?.[0]?.id || null); } })
      .catch((issue) => { if (!controller.signal.aborted) setError(issue.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [inView, query]);

  const selected = items.find((item) => item.id === selectedId) || items[0];

  return <section className="observations-section section-space" ref={sectionRef} aria-labelledby="observation-title"><div className="container">
    <div className="observation-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> {eyebrow}</span><h2 id="observation-title">{title}</h2><p>{description || 'Browse real NASA image archive records. These are dated observations, not live views of distant objects.'}</p></div>{options.length > 1 && <label className="observation-select">EXPLORE OBSERVATIONS<select value={query} onChange={(event) => setQuery(event.target.value)}>{options.map((option) => { const label = typeof option === 'string' ? option : option.label; const value = typeof option === 'string' ? option : option.query; return <option key={`${label}-${value}`} value={value}>{label}</option>; })}</select></label>}</div>
    {loading && <div className="observation-loading" role="status">Searching NASA's image archive for {query}...</div>}
    {error && <EmptyState title="Observations unavailable" description={`${error} Please try again when the API is online.`} />}
    {!loading && !error && !items.length && inView && <EmptyState title="No archive images found" description={`NASA's image library did not return imagery for "${query}". Try another topic.`} />}
    {selected && !loading && !error && <div className="observation-layout"><div className="observation-primary"><div className="observation-primary-image">{failedImage === selected.id ? <div className="observation-image-error"><ImageOff size={28} /><span>Image is unavailable. Open the archive record below.</span></div> : <img key={selected.id} src={selected.image} alt={selected.title} loading="lazy" onError={() => setFailedImage(selected.id)} />}</div><div className="observation-primary-copy"><span>NASA IMAGE & VIDEO LIBRARY / {archiveDate(selected.date)}</span><h3>{selected.title}</h3><p>{selected.description || 'Open the NASA record for details about this observation.'}</p><a href={selected.url || `https://images.nasa.gov/details/${encodeURIComponent(selected.id)}`} target="_blank" rel="noopener noreferrer" className="text-link">View source record <ArrowUpRight size={17} /></a></div></div><div className="observation-index" role="group" aria-label="Choose an archived image">{items.map((item, index) => <button type="button" key={item.id} className={selected.id === item.id ? 'active' : ''} aria-pressed={selected.id === item.id} onClick={() => setSelectedId(item.id)}><span>{String(index + 1).padStart(2, '0')} / {archiveDate(item.date)}</span><strong>{item.title}</strong><ArrowUpRight size={16} /></button>)}</div></div>}
    <p className="observation-disclaimer">Archive dates reflect NASA metadata and may differ from the date an image was taken. A live camera feed does not exist for most distant worlds, stars, or black holes.</p>
  </div></section>;
}