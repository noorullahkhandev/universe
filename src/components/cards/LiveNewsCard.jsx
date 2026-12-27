import { ArrowUpRight } from 'lucide-react';
import ImageWithFallback from '../common/ImageWithFallback';
import { media } from '../../data/media';

export default function LiveNewsCard({ article }) {
  return <article className="news-card live-news-card">
    <a href={article.url} target="_blank" rel="noopener noreferrer" className="news-card-image" aria-label={`Read ${article.title} at ${article.source}`}><ImageWithFallback src={article.image} fallbackSrc={media.galaxy} alt={article.title} /></a>
    <div className="news-card-meta"><span>{article.source}</span><span>{article.date ? new Date(article.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''}</span></div>
    <h3><a href={article.url} target="_blank" rel="noopener noreferrer">{article.title}</a></h3>
    <p>{article.description}</p>
    <a className="text-link news-read" href={article.url} target="_blank" rel="noopener noreferrer">Read at source <ArrowUpRight size={16} /></a>
  </article>;
}