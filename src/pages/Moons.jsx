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
import { moonParents } from '../data/moons';
import { useCatalog } from '../context/CatalogContext';
import { media } from '../data/media';

export default function Moons() {
  const moons = useCatalog('moons');
  const [parent, setParent] = useState('All');
  const [selected, setSelected] = useState(null);
  const visible = parent === 'All' ? moons : moons.filter((moon) => moon.parent === parent);

  return <>
    <PageHeader eyebrow="WORLDS AROUND WORLDS" title="Moon explorer." description="Icy oceans, volcanic landscapes, and ancient craters. There is much more to moons than meets the eye." image={media.moon} imagePosition="72% center" breadcrumb="Moons" />
    <section className="section-space"><div className="container"><SectionTitle eyebrow="NATURAL SATELLITES" title="Meet the remarkable moons" description="A moon is a natural object that orbits a planet or another larger body. Filter these featured moons by their parent planet." /><div className="catalog-toolbar"><FilterTabs items={moonParents} value={parent} onChange={setParent} label="Filter moons by parent planet" /><span>{visible.length} MOON{visible.length !== 1 ? 'S' : ''}</span></div>{visible.length ? <div className="resource-grid">{visible.map((moon) => <ResourceCard key={moon.id} id={moon.id} title={moon.name} eyebrow={`MOON OF ${moon.parent.toUpperCase()}`} image={moon.image} fallback={media.moon} description={moon.description} meta={[["Diameter", moon.diameter], ["Discovery", moon.discovery]]} fact={moon.fact} action="Explore moon" onAction={() => setSelected(moon)} />)}</div> : <EmptyState title="No moons in this group" description="Select another parent planet to see its featured moons." />}<p className="data-note">Some moon images come from spacecraft archives; when unavailable, a Moon image is shown as a visual placeholder.</p></div></section>
    <ObservationPanel title="Moons through a spacecraft's lens." description="Select a moon to explore actual NASA archive records and their dates, rather than a simulated live view." initialQuery={moons.find((moon) => moon.id === 'europa')?.name || moons[0]?.name || 'Europa'} options={moons.map((moon) => moon.name)} />
    <DetailModal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.name || 'Moon details'}>{selected && <><div className="modal-image"><ImageWithFallback src={selected.image} fallbackSrc={media.moon} alt={selected.name} /></div><div className="modal-content"><span className="eyebrow"><span className="eyebrow-line" /> MOON OF {selected.parent.toUpperCase()}</span><h2>{selected.name}</h2><p>{selected.description}</p><dl className="modal-facts"><div><dt>Diameter</dt><dd>{selected.diameter}</dd></div><div><dt>Discovery</dt><dd>{selected.discovery}</dd></div></dl><div className="modal-callout"><strong>Did you know?</strong><p>{selected.fact}</p></div><SaveControls type="moons" slug={selected.id} /><Discussion type="moons" slug={selected.id} /></div></>}</DetailModal>
  </>;
}