import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { loadEarthObservation } from '../../lib/publicFeeds';
import EmptyState from '../common/EmptyState';
import { media } from '../../data/media';

export default function EarthFeed({ compact = false }) {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [feed, setFeed] = useState(null);
  const [error, setError] = useState('');
  const [imageFailed, setImageFailed] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return undefined;
    if (!('IntersectionObserver' in window)) { setVisible(true); return undefined; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, { rootMargin: '320px' });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return undefined;
    let active = true;
    const load = async () => {
      try {
        const result = await loadEarthObservation();
        if (active) { setFeed(result); setImageFailed(false); setError(''); }
      } catch (issue) {
        if (active) setError(issue.message);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    const interval = window.setInterval(load, 10 * 60_000);
    return () => { active = false; window.clearInterval(interval); };
  }, [visible]);

  const delayed = feed && Date.now() - new Date(feed.publishedAt).getTime() > 90 * 60_000;
  const publishedAt = feed?.publishedAt ? new Date(feed.publishedAt).toLocaleString('en-US', { timeZone: 'UTC', dateStyle: 'medium', timeStyle: 'short' }) : '';

  return <section ref={sectionRef} className={`live-earth-section ${compact ? 'live-earth-compact' : ''}`} aria-labelledby={compact ? 'home-earth-title' : 'live-earth-title'}>
    <div className="container live-earth-layout">
      <div className="live-earth-copy">
        <span className="eyebrow"><span className="eyebrow-line" /> A WINDOW TO EARTH</span>
        <h2 id={compact ? 'home-earth-title' : 'live-earth-title'}>Our world,<br /><span>as seen from orbit.</span></h2>
        <p>NOAA's GOES-19 satellite observes the Western Hemisphere. GeoColor blends visible and infrared data, updating as new full-disk images are published.</p>
        {feed && <div className="live-earth-time"><RefreshCw size={16} /><span>{delayed ? 'Latest available image, delayed' : 'Near-real-time Earth imagery'}<strong>Image published {publishedAt} UTC</strong></span></div>}
        <p className="live-earth-caveat">This is a recent satellite image, not a continuous live video feed. Nighttime city lights are a static overlay.</p>
        {compact ? <Link to="/live" className="text-link">Open live tracking <ArrowUpRight size={17} /></Link> : feed && <a href={feed.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-link">View original at NOAA <ArrowUpRight size={17} /></a>}
      </div>
      <div className="live-earth-visual">
        {feed && !imageFailed ? <figure><img key={feed.publishedAt} src={`${feed.image}?v=${encodeURIComponent(feed.publishedAt)}`} alt={`GOES-19 satellite GeoColor view of the Western Hemisphere, image published ${publishedAt} UTC`} loading={compact ? 'lazy' : 'eager'} onError={() => setImageFailed(true)} /><figcaption>GOES-19 / GOES-East · GeoColor · CIRA/NOAA</figcaption></figure> : compact ? <figure className="earth-preview-illustration"><img src={media.hero} alt="Illustration of Earth from space" loading="lazy" /><figcaption>Illustration / {loading ? 'connecting to NOAA' : 'live image unavailable'}</figcaption></figure> : loading ? <div className="earth-loading" role="status">Connecting to NOAA imagery...</div> : <EmptyState title="Earth image unavailable" description={imageFailed ? 'The latest image could not load. Visit the source to view it directly.' : error || 'The satellite feed is temporarily unavailable.'} />}
      </div>
    </div>
  </section>;
}