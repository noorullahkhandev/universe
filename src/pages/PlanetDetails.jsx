import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import PlanetVisual from '../components/cards/PlanetVisual';
import PlanetCard from '../components/cards/PlanetCard';
import SectionTitle from '../components/common/SectionTitle';
import Button from '../components/common/Button';
import SaveControls from '../components/common/SaveControls';
import Discussion from '../components/common/Discussion';
import ObservationPanel from '../components/live/ObservationPanel';
import NotFound from './NotFound';
import { useCatalog } from '../context/CatalogContext';

export default function PlanetDetails() {
  const { id } = useParams();
  const planets = useCatalog('planets');
  const planet = planets.find((item) => item.id === id);
  const [openFact, setOpenFact] = useState(0);
  if (!planet) return <NotFound />;

  const quickFacts = [
    ['Distance from Sun', planet.distance], ['Diameter', planet.diameter], ['Gravity', planet.gravity], ['Orbital period', planet.orbitalPeriod],
    ['Rotation', planet.rotationPeriod], ['Temperature', planet.temperature], ['Known moons', planet.moons], ['Atmosphere', planet.atmosphere],
  ];
  const related = planets.filter((item) => item.id !== planet.id).sort((a, b) => Math.abs(a.order - planet.order) - Math.abs(b.order - planet.order)).slice(0, 3);

  return <>
    <section className="planet-detail-hero" style={{ '--detail-color': planet.color }}><div className="container planet-detail-inner"><div className="planet-detail-copy"><nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><ChevronRight size={13} /><Link to="/planets">Planets</Link><ChevronRight size={13} /><span aria-current="page">{planet.name}</span></nav><span className="eyebrow"><span className="eyebrow-line" /> PLANET 0{planet.order} / 08</span><h1>{planet.name}<span>.</span></h1><p className="planet-detail-tagline">{planet.tagline}</p><p className="planet-detail-description">{planet.description}</p><Button to="/solar-system" variant="outline">View solar system</Button><a className="text-link planet-eyes-link" href={`https://eyes.nasa.gov/apps/solar-system/#/${planet.id}`} target="_blank" rel="noopener noreferrer">See its current modeled position in NASA Eyes <ArrowUpRight size={17} /></a><SaveControls type="planets" slug={planet.id} /></div><div className="planet-detail-visual"><div className="planet-halo" /><PlanetVisual planet={planet} size="detail" /></div></div></section>
    <section className="section-space quick-facts-section"><div className="container"><SectionTitle eyebrow="AT A GLANCE" title={`Meet ${planet.name}`} description="Essential numbers and characteristics. Values can vary by measurement and are rounded for readability." /><dl className="detail-facts-grid">{quickFacts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></div></section>
    <section className="section-space planet-story-section"><div className="container planet-story-grid"><div><span className="eyebrow"><span className="eyebrow-line" /> UNDER THE SURFACE</span><h2>A world unlike any other.</h2><p>{planet.physical}</p><p>{planet.atmosphere}. Its temperature is {planet.temperature.toLowerCase()}.</p></div><div className="planet-story-side"><div><span>01 / PHYSICAL CHARACTERISTICS</span><h3>What is it made of?</h3><p>{planet.physical}</p></div><div><span>02 / SCIENTIFIC IMPORTANCE</span><h3>Why do we study it?</h3><p>{planet.importance}</p></div></div></div></section>
    <section className="section-space planet-facts-section"><div className="container"><SectionTitle eyebrow="A LITTLE MORE WONDER" title="Did you know?" description={`Three fascinating things about ${planet.name}. Select a fact to reveal more.`} /><div className="did-you-know-grid">{planet.facts.map((fact, index) => <button key={fact} type="button" className={`did-you-know ${openFact === index ? 'active' : ''}`} onClick={() => setOpenFact(openFact === index ? -1 : index)} aria-expanded={openFact === index}><span>0{index + 1} / FACT</span><strong>{openFact === index ? fact : `Discover fact 0${index + 1} about ${planet.name}`}</strong><ArrowUpRight size={20} /></button>)}</div></div></section>
    <section className="section-space exploration-section"><div className="container exploration-layout"><div><span className="eyebrow"><span className="eyebrow-line" /> BEYOND OBSERVATION</span><h2>Exploring {planet.name}</h2><p>{planet.importance}</p><Link to="/missions" className="text-link">Browse space missions <ArrowUpRight size={17} /></Link></div><div className="mission-name-list"><span className="small-label">MISSIONS & OBSERVATORIES</span>{planet.missionNames.map((name, index) => <div key={name}><span>0{index + 1}</span><strong>{name}</strong><ArrowUpRight size={17} /></div>)}</div></div></section>
    <section className="section-space related-section"><div className="container"><SectionTitle eyebrow="KEEP TRAVELING" title="Other worlds to explore" action={<Link to="/planets" className="text-link"><ArrowLeft size={16} /> All planets</Link>} /><div className="planet-grid related-grid">{related.map((item) => <PlanetCard key={item.id} planet={item} />)}</div></div></section>
    <ObservationPanel key={planet.id} title={`Our view of ${planet.name}.`} description={`Explore real, dated NASA archive images related to ${planet.name}. Continuous live imagery from distant planets is not available.`} initialQuery={planet.name} />
    <section className="section-space community-section"><div className="container community-container"><SectionTitle eyebrow="KEEP THE CONVERSATION GOING" title={`Talk about ${planet.name}`} description="Questions make exploration better. Join the conversation with other curious minds." /><Discussion type="planets" slug={planet.id} /></div></section>
  </>;
}