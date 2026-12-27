import { useState } from 'react';
import PageHeader from '../components/layout/PageHeader';
import PlanetCard from '../components/cards/PlanetCard';
import FilterTabs from '../components/common/FilterTabs';
import SectionTitle from '../components/common/SectionTitle';
import EmptyState from '../components/common/EmptyState';
import ObservationPanel from '../components/live/ObservationPanel';
import { planetTypes } from '../data/planets';
import { useCatalog } from '../context/CatalogContext';
import { media } from '../data/media';

export default function Planets() {
  const planets = useCatalog('planets');
  const [filter, setFilter] = useState('All');
  const visible = filter === 'All' ? planets : planets.filter((planet) => planet.type === filter);
  return <>
    <PageHeader eyebrow="EIGHT WORLDS / ENDLESS WONDER" title="Planet explorer." description="From scorched Mercury to windswept Neptune, get to know the eight planets of our solar system." image={media.hero} imagePosition="60% center" breadcrumb="Planets" />
    <section className="section-space"><div className="container"><SectionTitle eyebrow="FIND YOUR WORLD" title="Where will you go first?" description="Filter by planet family, then open a world to discover its science, history, and missions." /><div className="catalog-toolbar"><FilterTabs items={planetTypes} value={filter} onChange={setFilter} label="Filter planets by type" /><span>{visible.length} WORLD{visible.length !== 1 ? 'S' : ''}</span></div>{visible.length ? <div className="planet-grid">{visible.map((planet) => <PlanetCard key={planet.id} planet={planet} />)}</div> : <EmptyState title="No planets in this collection" description="Try another planet family to continue exploring." />}<p className="data-note">Planet images are illustrative and sizes are not shown to scale.</p></div></section>
    <ObservationPanel title="Planets, seen by spacecraft." description="Select a world to explore dated NASA archive images. These are observations, not live video feeds from the planets." initialQuery={planets[0]?.name || 'Earth'} options={planets.map((planet) => planet.name)} />
  </>;
}