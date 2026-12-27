import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import SectionTitle from '../components/common/SectionTitle';
import FilterTabs from '../components/common/FilterTabs';
import ResourceCard from '../components/cards/ResourceCard';
import DetailModal from '../components/common/DetailModal';
import EmptyState from '../components/common/EmptyState';
import ImageWithFallback from '../components/common/ImageWithFallback';
import SaveControls from '../components/common/SaveControls';
import ObservationPanel from '../components/live/ObservationPanel';
import { useCatalog } from '../context/CatalogContext';
import { media } from '../data/media';

export default function Satellites() {
  const satelliteTypes = useCatalog('satellites');
  const orbitBands = useCatalog('satellite-orbits');
  const satelliteSteps = useCatalog('satellite-steps');
  const [category, setCategory] = useState('Artificial Satellites');
  const [orbitName, setOrbitName] = useState('LEO');
  const orbit = orbitBands.find((band) => band.name === orbitName) || orbitBands[0];
  const [selected, setSelected] = useState(null);

  return <>
    <PageHeader eyebrow="CONNECTED BY ORBIT" title="Satellite explorer." description="Natural companions and human-made machines all follow paths shaped by gravity. Learn what they do and how they stay up there." image={media.telescope} imagePosition="65% center" breadcrumb="Satellites" />
    <section className="section-space"><div className="container"><SectionTitle eyebrow="START WITH THE BASICS" title="What is a satellite?" description="A satellite is any object that orbits a larger body. Some are natural, like Earth's Moon; others are built and launched by people." /><FilterTabs items={['Artificial Satellites', 'Natural Satellites']} value={category} onChange={setCategory} label="Satellite category" />
      {category === 'Natural Satellites' ? <div className="satellite-natural"><div className="satellite-natural-image"><ImageWithFallback src={media.moon} alt="The Moon, Earth's natural satellite" /></div><div><span className="eyebrow"><span className="eyebrow-line" /> NATURAL COMPANIONS</span><h3>Moons are satellites, too.</h3><p>Natural satellites form or are captured through gravitational processes. They orbit planets and dwarf planets without being placed there by a rocket. Earth's Moon, Jupiter's Europa, and Saturn's Titan are all natural satellites.</p><Link to="/moons" className="text-link">Meet the moons <ArrowUpRight size={17} /></Link></div></div> : <><div className="satellite-intro"><h3>Technology above us.</h3><p>Artificial satellites are spacecraft placed in orbit to observe Earth, study the universe, navigate, and connect people. Select a type for its orbit, purpose, and real-world applications.</p></div>{satelliteTypes.length ? <div className="resource-grid">{satelliteTypes.map((item) => <ResourceCard key={item.id} id={item.id} title={item.name} eyebrow="ARTIFICIAL SATELLITE" image={item.image} fallback={media.telescope} description={item.purpose} meta={[["Typical orbit", item.altitude], ["Example", item.example]]} action="How it works" onAction={() => setSelected(item)} />)}</div> : <EmptyState title="No satellites published yet" />}</>}
    </div></section>
    <section className="satellite-tracker-bridge"><div className="container satellite-tracker-bridge-inner"><div><span className="eyebrow"><span className="eyebrow-line" /> LOOK UP RIGHT NOW</span><h2>Find a spacecraft above Earth.</h2><p>Follow estimated positions for the ISS, Hubble, and weather satellites on a live-updating world map.</p></div><Link to="/live" className="button button-primary">Open the live map <ArrowUpRight size={17} /></Link></div></section>
    <section className="section-space satellite-orbits-section"><div className="container"><SectionTitle eyebrow="FINDING THE RIGHT PATH" title="Different orbits, different jobs" description="A satellite's altitude determines how fast it circles Earth and what it can see or communicate with." />{orbit ? <div className="orbit-band-layout"><div className="orbit-band-options">{orbitBands.map((band) => <button key={band.name} type="button" className={orbit.name === band.name ? 'active' : ''} onClick={() => setOrbitName(band.name)} aria-pressed={orbit.name === band.name}><span>{band.name}</span><strong>{band.full}</strong><ArrowUpRight size={18} /></button>)}</div><div className="orbit-band-detail" key={orbit.name}><span className="small-label">ORBIT / {orbit.name}</span><h3>{orbit.full}</h3><strong>{orbit.range}</strong><p>{orbit.description}</p><div className="orbit-band-graphic" aria-hidden="true"><span /><span /><span /></div></div></div> : <EmptyState title="No orbit lessons published yet" />}</div></section>
    <section className="section-space"><div className="container"><SectionTitle eyebrow="FROM THE GROUND UP" title="How does a satellite work?" description="Every mission is different, but most follow the same basic journey from launch to useful data." />{satelliteSteps.length ? <div className="step-grid">{satelliteSteps.map((step) => <div key={step.id || step.number} className="process-step"><span>{step.number}</span><h3>{step.title}</h3><p>{step.description}</p></div>)}</div> : <EmptyState title="No satellite lessons published yet" />}</div></section>
    <ObservationPanel title="Satellites through the archive." description="Explore real NASA images of instruments, observatories, and launches. Their archive dates are shown; for current Earth views, open the live map." initialQuery="Hubble Space Telescope" options={['Hubble Space Telescope', 'GOES weather satellite', 'International Space Station', 'Earth observation satellite']} />
    <DetailModal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.name || 'Satellite details'}>{selected && <><div className="modal-image"><ImageWithFallback src={selected.image} fallbackSrc={media.telescope} alt={selected.name} /></div><div className="modal-content"><span className="eyebrow"><span className="eyebrow-line" /> ARTIFICIAL SATELLITE</span><h2>{selected.name}</h2><p>{selected.purpose}</p><dl className="modal-facts"><div><dt>Typical orbit / altitude</dt><dd>{selected.altitude}</dd></div><div><dt>Example</dt><dd>{selected.example}</dd></div></dl><div className="modal-callout"><strong>Application</strong><p>{selected.fact}</p></div><p>Rockets launch these spacecraft into orbit. Antennas exchange instructions and data with ground stations using radio communication.</p><SaveControls type="satellites" slug={selected.id} /></div></>}</DetailModal>
  </>;
}