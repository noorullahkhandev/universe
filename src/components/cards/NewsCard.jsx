import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import ImageWithFallback from '../common/ImageWithFallback';
import { media } from '../../data/media';

export default function NewsCard({ article }) {
  const date = new Date(`${article.date}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  return <article className="news-card" id={article.id}>
    <Link to={`/news?article=${article.id}`} className="news-card-image" aria-label={`Read ${article.title}`}><ImageWithFallback src={article.image} fallbackSrc={media.galaxy} alt={article.title} /></Link>
    <div className="news-card-meta"><span>{article.category}</span><span>{date}</span></div>
    <h3><Link to={`/news?article=${article.id}`}>{article.title}</Link></h3>
    <p>{article.description}</p>
    <Link className="text-link news-read" to={`/news?article=${article.id}`}>Read More <ArrowUpRight size={16} /></Link>
  </article>;
}