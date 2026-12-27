import { Link } from 'react-router-dom';
import { ArrowUpRight, Plus, Minus } from 'lucide-react';
import { useState } from 'react';
import Button from '../common/Button';
import SectionTitle from '../common/SectionTitle';
import ImageWithFallback from '../common/ImageWithFallback';
import { useCatalog } from '../../context/CatalogContext';
import { media } from '../../data/media';

export function FeaturedMissions() {
  const missions = useCatalog('missions');
  const selected = [missions.find((mission) => mission.id === 'webb'), missions.find((mission) => mission.id === 'perseverance')].filter(Boolean);
  const featured = selected.length ? selected : missions.slice(0, 2);
  if (!featured.length) return null;
  return <section className="section-space missions-preview"><div className="container">
    <SectionTitle eyebrow="HUMAN INGENUITY" title="Missions beyond imagination" description="Meet the spacecraft bringing distant worlds and ancient light a little closer." action={<Link to="/missions" className="text-link">All missions <ArrowUpRight size={17} /></Link>} />
    <div className="featured-mission-grid">{featured.map((mission, index) => <Link className="featured-mission" key={mission.id} to={`/missions#${mission.id}`}>
      <ImageWithFallback src={mission.image} fallbackSrc={media.telescope} alt={mission.name} />
      <span className="featured-mission-overlay" />
      <span className="featured-mission-content"><span className="small-label">0{index + 1} / FEATURED MISSION</span><strong>{mission.name}</strong><span>{mission.destination} <ArrowUpRight size={18} /></span></span>
    </Link>)}</div>
  </div></section>;
}

export function ImageFeature({ eyebrow, title, description, image, to, linkText, className = '' }) {
  return <section className={`image-feature ${className}`} style={{ backgroundImage: `linear-gradient(90deg, rgba(5,10,17,.98) 0%, rgba(5,10,17,.88) 36%, rgba(5,10,17,.18) 100%), url('${image}')` }}>
    <div className="container image-feature-inner"><div className="image-feature-copy"><span className="eyebrow"><span className="eyebrow-line" /> {eyebrow}</span><h2>{title}</h2><p>{description}</p><Button to={to} variant="outline">{linkText}</Button></div></div>
  </section>;
}

const facts = [
  { question: 'The light we see is a journey through time.', answer: 'Sunlight takes about eight minutes to reach Earth. Light from the Andromeda Galaxy has traveled roughly 2.5 million years before arriving in our telescopes.' },
  { question: 'A day is not the same length on every planet.', answer: 'Jupiter spins once in just under 10 hours. Venus rotates so slowly that a single turn takes about 243 Earth days.' },
  { question: 'Most of the universe is still a mystery.', answer: 'Ordinary matter makes up only a small fraction of the universe in the standard cosmological model. Dark matter and dark energy are names for effects scientists are still working to understand.' },
];

export function AstronomyFacts() {
  const [openIndex, setOpenIndex] = useState(0);
  return <section className="section-space facts-section"><div className="container facts-layout">
    <div><span className="eyebrow"><span className="eyebrow-line" /> THE WONDER OF IT ALL</span><h2>Space changes the way we see everything.</h2><p>Start with a few truths that make the universe feel a little closer.</p><Link to="/discoveries" className="text-link">More discoveries <ArrowUpRight size={17} /></Link></div>
    <div className="facts-list">{facts.map((fact, index) => <div className="fact-item" key={fact.question}><button type="button" aria-expanded={openIndex === index} onClick={() => setOpenIndex(openIndex === index ? -1 : index)}><span>0{index + 1}</span><strong>{fact.question}</strong>{openIndex === index ? <Minus size={19} /> : <Plus size={19} />}</button>{openIndex === index && <p>{fact.answer}</p>}</div>)}</div>
  </div></section>;
}