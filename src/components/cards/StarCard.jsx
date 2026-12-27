import { ArrowUpRight } from 'lucide-react';
import ImageWithFallback from '../common/ImageWithFallback';
import { media } from '../../data/media';

export default function StarCard({ star, onOpen }) {
  return <article className="star-card" id={star.id} style={{ '--star-color': star.color }}>
    <div className="star-card-sky"><ImageWithFallback src={star.image} fallbackSrc={media.sun} alt={`Illustrative view of ${star.name}`} /><span aria-hidden="true" /></div>
    <div className="star-card-body"><span className="small-label">{star.type}</span><h3>{star.name}</h3><div className="star-card-facts"><span>{star.temperature}</span><span>{star.distance}</span></div><button type="button" className="text-link" onClick={onOpen}>View star profile <ArrowUpRight size={16} /></button></div>
  </article>;
}