import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import SectionTitle from '../common/SectionTitle';
import ImageWithFallback from '../common/ImageWithFallback';
import { apiRequest } from '../../lib/api';

export default function ApodFeature() {
  const [apod, setApod] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    apiRequest('/nasa/apod', { signal: controller.signal })
      .then((item) => { if (!controller.signal.aborted) setApod(item); })
      .catch((issue) => { if (!controller.signal.aborted) setError(issue.message); });
    return () => controller.abort();
  }, []);

  return <section className="section-space apod-section"><div className="container"><SectionTitle eyebrow="FROM NASA" title="Astronomy picture of the day" description="One remarkable view of the universe, selected and explained by NASA's APOD team." />
    {apod ? <div className="apod-layout"><div className="apod-image">{apod.image ? <ImageWithFallback src={apod.image} alt={apod.title} /> : <div className="apod-video-state">Today's APOD is a video. Open it at NASA.</div>}</div><div className="apod-copy"><span className="small-label">{apod.date} / {apod.copyright}</span><h3>{apod.title}</h3><p>{apod.explanation}</p>{apod.link && <a href={apod.link} target="_blank" rel="noopener noreferrer" className="text-link">View original at NASA <ArrowUpRight size={17} /></a>}</div></div> : <p className="apod-placeholder">{error || 'Loading today\'s image from NASA...'}</p>}
  </div></section>;
}