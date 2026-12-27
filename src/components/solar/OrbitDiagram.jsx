import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import PlanetVisual from '../cards/PlanetVisual';
import { sun as defaultSun } from '../../data/planets';
import { useCatalog } from '../../context/CatalogContext';

export default function OrbitDiagram({ initialPlanet = 'earth', compact = false, onSelect }) {
  const [selectedId, setSelectedId] = useState(initialPlanet);
  const planets = useCatalog('planets');
  const sun = useCatalog('solar-bodies')[0] || defaultSun;
  const bodies = [sun, ...planets];
  const selected = bodies.find((body) => body.id === selectedId) || sun;

  return <div className={`orbit-explorer ${compact ? 'orbit-explorer-compact' : ''}`}>
    <div className="orbit-track-scroll" aria-label="Scrollable visual of the solar system">
      <div className="orbit-track">
        {bodies.map((body) => <button key={body.id} type="button" className={`orbit-node orbit-node-${body.id} ${selectedId === body.id ? 'selected' : ''}`} onClick={() => { setSelectedId(body.id); onSelect?.(body); }} aria-pressed={selectedId === body.id} aria-label={`Select ${body.name}`}>
          <PlanetVisual planet={body} size="orbit" /><span>{body.name}</span>
        </button>)}
      </div>
    </div>
    <div className="orbit-caption"><span>THE SUN</span><span>OUTER SOLAR SYSTEM <ArrowUpRight size={13} aria-hidden="true" /></span></div>
    <div className="orbit-info" key={selected.id}>
      <div><span className="small-label">SELECTED CELESTIAL BODY</span><h3>{selected.name}<span className="orbit-info-type"> / {selected.type}</span></h3><p>{selected.description}</p></div>
      <div className="orbit-info-aside"><div><span>FROM THE SUN</span><strong>{selected.distance}</strong></div>{selected.id !== 'sun' && <Link to={`/planets/${selected.id}`} className="text-link">Explore {selected.name} <ArrowUpRight size={17} /></Link>}</div>
    </div>
    <p className="diagram-note">Illustrative positions and sizes, not to scale. Select a world to learn more.</p>
  </div>;
}