import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import PlanetVisual from './PlanetVisual';

export default function PlanetCard({ planet }) {
  return <Link to={`/planets/${planet.id}`} className="planet-card" id={planet.id}>
    <span className="planet-card-number">0{planet.order} / SOLAR SYSTEM</span>
    <div className="planet-card-visual"><PlanetVisual planet={planet} size="card" /></div>
    <div className="planet-card-bottom"><div><span className="small-label">{planet.type}</span><h3>{planet.name}</h3><p>{planet.tagline}</p></div><span className="planet-card-action">Explore <span className="circle-arrow" aria-hidden="true"><ArrowUpRight size={19} /></span></span></div>
  </Link>;
}