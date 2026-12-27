import { useState } from 'react';
import PageHeader from '../components/layout/PageHeader';
import SectionTitle from '../components/common/SectionTitle';
import FilterTabs from '../components/common/FilterTabs';
import DetailModal from '../components/common/DetailModal';
import EmptyState from '../components/common/EmptyState';
import ResourceCard from '../components/cards/ResourceCard';
import ImageWithFallback from '../components/common/ImageWithFallback';
import SaveControls from '../components/common/SaveControls';
import Discussion from '../components/common/Discussion';
import ObservationPanel from '../components/live/ObservationPanel';
import { missionCategories } from '../data/missions';
import { useCatalog } from '../context/CatalogContext';
import { media } from '../data/media';

export default function Missions() {
  const missions = useCatalog('missions');
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState(null);
  const visible = category === 'All' ? missions : missions.filter((mission) => mission.category === category);

  return <>
    <PageHeader eyebrow="HUMAN CURIOSITY IN MOTION" title="Space missions." description="Meet the spacecraft, observatories, and journeys changing what we know about the universe." image={media.telescope} imagePosition="57% center" breadcrumb="Space Missions" />
    <section className="section-space mission-intro-section"><div className="container split-editorial"><div><span className="eyebrow"><span className="eyebrow-line" /> FROM EARTH TO EVERYWHERE</span><h2>We go to learn.</h2></div><div><p>Every mission starts with a question. Could Mars once support life? How do giant planets work? What did the earliest galaxies look like?</p><p>Explore a selection of historic and ongoing missions. Status and future schedules can change as programs evolve.</p></div></div></section>
    <section className="section-space"><div className="container"><SectionTitle eyebrow="THE MISSION ARCHIVE" title="Find a mission" description="Filter by destination or mission type, then open a mission to see what it set out to learn." /><div className="catalog-toolbar"><FilterTabs items={missionCategories} value={category} onChange={setCategory} label="Filter missions by category" /><span>{visible.length} MISSION{visible.length !== 1 ? 'S' : ''}</span></div>{visible.length ? <div className="resource-grid">{visible.map((mission) => <ResourceCard key={mission.id} id={mission.id} title={mission.name} eyebrow={mission.category.toUpperCase()} image={mission.image} fallback={media.telescope} description={mission.purpose} meta={[["Agency", mission.agency], ["Launch", mission.year], ["Destination", mission.destination], ["Status", mission.status]]} fact={mission.achievement} action="Mission details" onAction={() => setSelected(mission)} className="mission-card" />)}</div> : <EmptyState title="No missions in this category" description="Choose another destination to find a mission." />}</div></section>
    <ObservationPanel title="Scenes from the missions." description="Select a mission to explore NASA's public image archive. These are historical and recent mission records, not live video." initialQuery={missions[0]?.name || 'Apollo 11'} options={missions.map((mission) => mission.name)} />
    <DetailModal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.name || 'Mission details'}>{selected && <><div className="modal-image"><ImageWithFallback src={selected.image} fallbackSrc={media.telescope} alt={`Image representing ${selected.name}`} /></div><div className="modal-content"><span className="eyebrow"><span className="eyebrow-line" /> {selected.category.toUpperCase()}</span><h2>{selected.name}</h2><p>{selected.detail}</p><dl className="modal-facts"><div><dt>Agency</dt><dd>{selected.agency}</dd></div><div><dt>Launch year</dt><dd>{selected.year}</dd></div><div><dt>Destination</dt><dd>{selected.destination}</dd></div><div><dt>Status</dt><dd>{selected.status}</dd></div></dl><div className="modal-callout"><strong>Mission purpose</strong><p>{selected.purpose}</p></div><div className="modal-callout modal-callout-secondary"><strong>Key achievement</strong><p>{selected.achievement}</p></div><SaveControls type="missions" slug={selected.id} /><Discussion type="missions" slug={selected.id} /></div></>}</DetailModal>
  </>;
}