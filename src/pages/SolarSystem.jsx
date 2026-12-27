import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/layout/PageHeader';
import SectionTitle from '../components/common/SectionTitle';
import OrbitDiagram from '../components/solar/OrbitDiagram';
import PlanetCard from '../components/cards/PlanetCard';
import PlanetVisual from '../components/cards/PlanetVisual';
import ObservationPanel from '../components/live/ObservationPanel';
import NasaEyes from '../components/live/NasaEyes';
import { sun as defaultSun } from '../data/planets';
import { useCatalog } from '../context/CatalogContext';
import { media } from '../data/media';

export default function SolarSystem() {
  const planets = useCatalog('planets');
  const sun = useCatalog('solar-bodies')[0] || defaultSun;
  const [selectedId, setSelectedId] = useState('earth');
  const selected = [sun, ...planets].find((body) => body.id === selectedId) || sun;
  const facts = [
    ['Distance from Sun', selected.distance], ['Diameter', selected.diameter], ['Gravity', selected.gravity],
    ['Orbital period', selected.orbitalPeriod], ['Rotation period', selected.rotationPeriod], ['Temperature', selected.temperature],
    ['Moons', selected.moons], ['Atmosphere', selected.atmosphere],
  ];
  return <>
    <PageHeader eyebrow="THE NEIGHBORHOOD" title="Our solar system." description="Travel from the Sun to the distant ice giants. Every world has a story to tell." image={media.hero} imagePosition="60% center" breadcrumb="Solar System" />
    <section className="section-space"><div className="container"><SectionTitle eyebrow="INTERACTIVE EXPLORER" title="Meet the worlds next door" description="Select a celestial body to compare its characteristics. Distances and planet sizes in the diagram are illustrative, not to scale." /><OrbitDiagram onSelect={(body) => setSelectedId(body.id)} /><div className="solar-facts" aria-live="polite"><div className="solar-facts-title"><span className="small-label">AT A GLANCE</span><h3>{selected.name}</h3><p>{selected.tagline || 'The center of our solar system'}</p></div><dl>{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></div><p className="data-note">* Moon totals change as new objects are confirmed. Temperatures and orbital values are approximate.</p></div></section>
    <section className="sun-feature-section"><div className="container sun-feature-inner"><div className="sun-feature-visual"><PlanetVisual planet={sun} size="sun" /></div><div><span className="eyebrow"><span className="eyebrow-line" /> THE HEART OF IT ALL</span><h2>It all begins with the Sun.</h2><p>The Sun is a star, not a planet. Its gravity holds our system together, and the energy produced by fusion in its core reaches Earth as warmth and light.</p><div className="sun-feature-data"><span>~4.6 billion years old</span><span>~1.39 million km across</span></div><Link to="/stars" className="text-link">Explore stars <ArrowUpRight size={17} /></Link></div></div></section>
    <NasaEyes />
    <section className="section-space"><div className="container"><SectionTitle eyebrow="EIGHT WORLDS" title="The planets" description="Explore the rocky inner planets and the giant worlds beyond the asteroid belt." /><div className="planet-grid">{planets.map((planet) => <PlanetCard key={planet.id} planet={planet} />)}</div></div></section>
    <ObservationPanel title="A closer look from our spacecraft." description="Explore real spacecraft observations in NASA's dated image archive. The solar system diagram is illustrative; these images are archival, not continuous live streams." initialQuery="Jupiter" options={planets.map((planet) => planet.name)} />
  </>;
}