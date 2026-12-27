import { useState } from 'react';

export default function PlanetVisual({ planet, size = 'medium', className = '' }) {
  const [imageFailed, setImageFailed] = useState(false);
  return <span className={`planet-visual planet-visual-${size} ${className} ${planet.id === 'saturn' ? 'has-rings' : ''}`} style={{ '--planet-color': planet.color || '#e9ac5e' }}>
    {planet.id === 'sun' || imageFailed || !planet.image ? <span className="planet-gradient" aria-label={`${planet.name} illustration`} role="img" /> : <img src={planet.image} alt={`${planet.name} planet`} loading="lazy" onError={() => setImageFailed(true)} />}
  </span>;
}