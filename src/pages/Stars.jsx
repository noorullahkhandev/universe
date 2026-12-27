import { useState } from 'react';
import PageHeader from '../components/layout/PageHeader';
import SectionTitle from '../components/common/SectionTitle';
import DetailModal from '../components/common/DetailModal';
import EmptyState from '../components/common/EmptyState';
import StarCard from '../components/cards/StarCard';
import ImageWithFallback from '../components/common/ImageWithFallback';
import SaveControls from '../components/common/SaveControls';
import ObservationPanel from '../components/live/ObservationPanel';
import { useCatalog } from '../context/CatalogContext';
import { media } from '../data/media';

export default function Stars() {
  const stars = useCatalog('stars');
  const starStages = useCatalog('star-stages');
  const [stageId, setStageId] = useState('main-sequence');
  const stage = starStages.find((item) => item.id === stageId) || starStages[0];
  const [selected, setSelected] = useState(null);

  return <>
    <PageHeader eyebrow="LIGHT YEARS OF WONDER" title="Star explorer." description="Meet the luminous engines of the cosmos and follow the extraordinary paths of their lives." image={media.sun} imagePosition="70% center" breadcrumb="Stars" />
    <section className="section-space star-intro-section"><div className="container split-editorial"><div><span className="eyebrow"><span className="eyebrow-line" /> THE LIGHT MAKERS</span><h2>What is a star?</h2></div><div><p>A star is a vast, self-gravitating sphere of hot gas and plasma. For most of its lifetime, energy released by nuclear fusion in its core pushes outward while gravity pulls inward.</p><p>Stars forge many of the elements that later become planets, oceans, and living things. Our Sun is one star among billions in the Milky Way.</p></div></div></section>
    <section className="section-space star-life-section"><div className="container"><SectionTitle eyebrow="A COSMIC LIFE CYCLE" title="The life of a star" description="A star's mass is the biggest factor in its future. Select a stage to learn what happens next." />{stage ? <div className="star-life-layout"><div className="star-stage-list">{starStages.map((item, index) => <button type="button" key={item.id} className={stage.id === item.id ? 'active' : ''} onClick={() => setStageId(item.id)} aria-pressed={stage.id === item.id}><span>{String(index + 1).padStart(2, '0')}</span><strong>{item.name}</strong><span className="stage-dot" /></button>)}</div><div className="star-stage-detail" key={stage.id} style={{ '--stage-color': stage.color }}><span className="star-stage-orb" aria-hidden="true" /><div><span className="small-label">{stage.subtitle.toUpperCase()}</span><h3>{stage.name}</h3><p>{stage.description}</p></div></div></div> : <EmptyState title="No star-life lessons published yet" />}<p className="data-note">These stages are branching possibilities, not a single sequence: Sun-like stars become white dwarfs, while some massive stars may become neutron stars or black holes.</p></div></section>
    <section className="section-space"><div className="container"><SectionTitle eyebrow="LOOK UP" title="Stars worth knowing" description="Explore some of the sky's most famous stars, from our closest neighbor to distant supergiants." />{stars.length ? <div className="star-grid">{stars.map((star) => <StarCard key={star.id} star={star} onOpen={() => setSelected(star)} />)}</div> : <EmptyState title="No star profiles published yet" />}<p className="data-note">Illustrative star imagery. Star distances, sizes, and temperatures are approximate and can be revised.</p></div></section>
    <ObservationPanel title="What telescopes reveal." description="Browse dated NASA archive observations related to these stars. Their light traveled for years before reaching us, so a live view is not possible." initialQuery={stars.find((star) => star.id === 'sun')?.name || stars[0]?.name || 'Sun'} options={stars.map((star) => star.name)} />
    <DetailModal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.name || 'Star details'}>{selected && <><div className="modal-image"><ImageWithFallback src={selected.image} fallbackSrc={media.sun} alt={`Illustrative view of ${selected.name}`} /></div><div className="modal-content"><span className="eyebrow"><span className="eyebrow-line" /> {selected.type.toUpperCase()}</span><h2>{selected.name}</h2><p>{selected.description}</p><dl className="modal-facts"><div><dt>Surface temperature</dt><dd>{selected.temperature}</dd></div><div><dt>Distance from Earth</dt><dd>{selected.distance}</dd></div><div><dt>Size</dt><dd>{selected.size}</dd></div><div><dt>Brightness</dt><dd>{selected.brightness}</dd></div></dl><SaveControls type="stars" slug={selected.id} /></div></>}</DetailModal>
  </>;
}