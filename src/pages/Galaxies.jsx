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
import { useCatalog } from '../context/CatalogContext';
import { media } from '../data/media';

export default function Galaxies() {
  const galaxies = useCatalog('galaxies');
  const galaxyTypes = useCatalog('galaxy-types');
  const [type, setType] = useState('All');
  const [selected, setSelected] = useState(null);
  const visible = type === 'All' ? galaxies : galaxies.filter((galaxy) => galaxy.type === type);

  return <>
    <PageHeader eyebrow="CITIES OF STARS" title="Galaxy explorer." description="Discover vast families of stars, gas, dust, and dark matter, held together by gravity across cosmic time." image={media.galaxy} imagePosition="66% center" breadcrumb="Galaxies" />
    <section className="section-space galaxy-types-section"><div className="container"><SectionTitle eyebrow="SHAPED BY GRAVITY" title="Four ways to be a galaxy" description="Astronomers group galaxies by their visible shapes. These categories describe appearance, not a fixed life cycle." />{galaxyTypes.length ? <div className="galaxy-type-grid">{galaxyTypes.map((item, index) => <button key={item.id} type="button" className={type === item.name ? 'active' : ''} onClick={() => setType(type === item.name ? 'All' : item.name)} aria-pressed={type === item.name}><span>0{index + 1} / GALAXY TYPE</span><strong>{item.name}</strong><p>{item.description}</p></button>)}</div> : <EmptyState title="No galaxy classes published" />}</div></section>
    <section className="section-space"><div className="container"><SectionTitle eyebrow="COSMIC NEIGHBORS & BEYOND" title="Galaxies to know" description="From our home in the Local Group to the enormous elliptical galaxy M87." /><div className="catalog-toolbar"><FilterTabs items={['All', ...galaxyTypes.map((item) => item.name)]} value={type} onChange={setType} label="Filter galaxy types" /><span>{visible.length} GALAX{visible.length === 1 ? 'Y' : 'IES'}</span></div>{visible.length ? <div className="resource-grid">{visible.map((galaxy) => <ResourceCard key={galaxy.id} id={galaxy.id} title={galaxy.name} eyebrow={`${galaxy.type.toUpperCase()} GALAXY`} image={galaxy.image} description={galaxy.description} meta={[["Distance", galaxy.distance], ["Approx. size", galaxy.size], ["Stars", galaxy.stars]]} fact={galaxy.fact} action="Explore galaxy" onAction={() => setSelected(galaxy)} />)}</div> : <EmptyState title="No galaxies in this group" description="Try another galaxy type to continue exploring." />}<p className="data-note">Gallery images are illustrative; measurements and star counts are estimates.</p></div></section>
    <ObservationPanel title="Light from other galaxies." description="These real NASA archive images show galaxies as they appeared when their light began its journey to us. They are not real-time camera feeds." initialQuery={galaxies[0]?.name || 'Andromeda Galaxy'} options={galaxies.map((galaxy) => galaxy.name)} />
    <DetailModal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.name || 'Galaxy details'}>{selected && <><div className="modal-image"><ImageWithFallback src={selected.image} fallbackSrc={media.galaxy} alt={`Illustrative galaxy image for ${selected.name}`} /></div><div className="modal-content"><span className="eyebrow"><span className="eyebrow-line" /> {selected.type.toUpperCase()} GALAXY</span><h2>{selected.name}</h2><p>{selected.description}</p><dl className="modal-facts"><div><dt>Distance</dt><dd>{selected.distance}</dd></div><div><dt>Approximate size</dt><dd>{selected.size}</dd></div><div><dt>Estimated stars</dt><dd>{selected.stars}</dd></div></dl><div className="modal-callout"><strong>Look closer</strong><p>{selected.fact}</p></div><SaveControls type="galaxies" slug={selected.id} /><Discussion type="galaxies" slug={selected.id} /></div></>}</DetailModal>
  </>;
}