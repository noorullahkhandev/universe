import { useState } from 'react';
import { ArrowUpRight, ExternalLink, Orbit } from 'lucide-react';
import { media } from '../../data/media';

const destinations = ['home', 'mercury', 'venus', 'earth', 'moon', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
const eyesUrl = (destination) => `https://eyes.nasa.gov/apps/solar-system/#/${destination}?embed=true&featured=false&menu=false`;

export default function NasaEyes() {
  const [launched, setLaunched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [destination, setDestination] = useState('home');

  const choose = (value) => {
    setDestination(value);
    if (launched) setLoading(true);
  };

  return <section className="nasa-eyes-section section-space" aria-labelledby="eyes-title"><div className="container">
    <div className="nasa-eyes-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> NASA EYES ON THE SOLAR SYSTEM</span><h2 id="eyes-title">Where are the worlds now?</h2><p>Move through a NASA/JPL 3D visualization of the current modeled positions of planets, moons, and spacecraft. This is a simulation based on mission data, not a live video camera.</p></div>{launched && <label className="observation-select">CHOOSE A DESTINATION<select value={destination} onChange={(event) => choose(event.target.value)}>{destinations.map((item) => <option key={item} value={item}>{item === 'home' ? 'Whole solar system' : item.charAt(0).toUpperCase() + item.slice(1)}</option>)}</select></label>}</div>
    {launched ? <div className="nasa-eyes-frame"><div className="nasa-eyes-frame-top"><span><Orbit size={17} /> NASA/JPL INTERACTIVE SIMULATION</span>{loading && <span>Loading destination...</span>}<a href={eyesUrl(destination)} target="_blank" rel="noopener noreferrer">Open full-screen <ExternalLink size={15} /></a></div><iframe key={destination} title={`NASA Eyes on the Solar System, ${destination === 'home' ? 'full solar system' : destination}`} src={eyesUrl(destination)} loading="lazy" allowFullScreen onLoad={() => setLoading(false)} /></div> : <div className="nasa-eyes-preview" style={{ backgroundImage: `linear-gradient(90deg, rgba(5,12,21,.95) 0%, rgba(5,12,21,.66) 43%, rgba(5,12,21,.1) 100%), url('${media.hero}')` }}><div><span className="small-label">REAL NASA DATA / INTERACTIVE 3D</span><h3>A front-row seat to the solar system.</h3><p>Launch NASA Eyes when you're ready to travel. Its controls and modeling run inside NASA's own viewer.</p><button type="button" className="button button-primary" onClick={() => { setLoading(true); setLaunched(true); }}>Launch 3D simulation <ArrowUpRight size={17} /></button></div></div>}
    <p className="nasa-eyes-credit">3D experience by NASA/JPL-Caltech. Planet positions are modeled, while distant-object images elsewhere on UNIVERSE are dated archive observations. <a href="https://science.nasa.gov/eyes/" target="_blank" rel="noopener noreferrer">About NASA Eyes <ArrowUpRight size={14} /></a></p>
  </div></section>;
}