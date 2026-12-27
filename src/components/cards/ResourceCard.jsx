import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import ImageWithFallback from '../common/ImageWithFallback';
import { media } from '../../data/media';

export default function ResourceCard({ id, title, eyebrow, image, fallback = media.galaxy, description, meta = [], fact, action = 'Explore details', onAction, to, className = '' }) {
  return <article className={`resource-card ${className}`} id={id}>
    <div className="resource-card-image"><ImageWithFallback src={image} fallbackSrc={fallback} alt={title} /></div>
    <div className="resource-card-body">
      {eyebrow && <span className="small-label">{eyebrow}</span>}
      <h3>{title}</h3>
      {description && <p className="resource-description">{description}</p>}
      {meta.length > 0 && <dl className="resource-meta">{meta.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
      {fact && <p className="resource-fact"><strong>Did you know?</strong> {fact}</p>}
      {onAction ? <button type="button" className="text-link resource-action" onClick={onAction}>{action} <ArrowUpRight size={16} /></button> : to ? <Link className="text-link resource-action" to={to}>{action} <ArrowUpRight size={16} /></Link> : null}
    </div>
  </article>;
}