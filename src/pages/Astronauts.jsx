import { useState } from 'react';
import PageHeader from '../components/layout/PageHeader';
import SectionTitle from '../components/common/SectionTitle';
import DetailModal from '../components/common/DetailModal';
import EmptyState from '../components/common/EmptyState';
import ResourceCard from '../components/cards/ResourceCard';
import ImageWithFallback from '../components/common/ImageWithFallback';
import SaveControls from '../components/common/SaveControls';
import ObservationPanel from '../components/live/ObservationPanel';
import { useCatalog } from '../context/CatalogContext';
import { media } from '../data/media';

export default function Astronauts() {
  const astronauts = useCatalog('astronauts');
  const [selected, setSelected] = useState(null);
  return <>
    <PageHeader eyebrow="THE HUMAN SIDE OF SPACE" title="Astronaut explorer." description="Behind every giant leap are people who studied, trained, and dared to go further." image={media.astronaut} imagePosition="74% 30%" breadcrumb="Astronauts" />
    <section className="section-space astronauts-intro"><div className="container split-editorial"><div><span className="eyebrow"><span className="eyebrow-line" /> THE EXPLORERS</span><h2>People who changed our horizon.</h2></div><div><p>Human spaceflight has expanded what we know about living beyond Earth and inspired generations to ask bigger questions.</p><p>Meet six pioneers whose journeys helped shape the story of exploration.</p></div></div></section>
    <section className="section-space"><div className="container"><SectionTitle eyebrow="PROFILES IN EXPLORATION" title="Meet the pioneers" description="Open a profile to read about the mission and legacy behind the name." />{astronauts.length ? <div className="resource-grid astronaut-grid">{astronauts.map((person) => <ResourceCard key={person.id} id={person.id} title={person.name} eyebrow={person.role.toUpperCase()} image={person.image} fallback={media.astronaut} description={person.achievement} meta={[["Nationality", person.nationality], ["Missions", person.mission]]} action="Read biography" onAction={() => setSelected(person)} className="astronaut-card" />)}</div> : <EmptyState title="No astronaut profiles published yet" />}<p className="data-note">Portraits via Wikimedia Commons. <a href="https://commons.wikimedia.org/wiki/File:RIAN_archive_612748_Valentina_Tereshkova.jpg" target="_blank" rel="noreferrer">Valentina Tereshkova portrait</a>: RIA Novosti archive / Alexander Mokletsov, <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0</a>. A generic image appears if a portrait is unavailable.</p></div></section>
    <ObservationPanel title="The people behind the missions." description="Browse NASA's dated photo archive for the explorers whose missions changed spaceflight." initialQuery={astronauts[0]?.name || 'Neil Armstrong'} options={astronauts.map((person) => person.name)} />
    <DetailModal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.name || 'Astronaut profile'}>{selected && <><div className="modal-image modal-portrait"><ImageWithFallback src={selected.image} fallbackSrc={media.astronaut} alt={`Portrait of ${selected.name}`} /></div><div className="modal-content"><span className="eyebrow"><span className="eyebrow-line" /> {selected.nationality.toUpperCase()} / {selected.year}</span><h2>{selected.name}</h2><p>{selected.biography}</p><dl className="modal-facts"><div><dt>Nationality</dt><dd>{selected.nationality}</dd></div><div><dt>Missions</dt><dd>{selected.mission}</dd></div></dl><div className="modal-callout"><strong>Legacy</strong><p>{selected.achievement}</p></div><SaveControls type="astronauts" slug={selected.id} /></div></>}</DetailModal>
  </>;
}