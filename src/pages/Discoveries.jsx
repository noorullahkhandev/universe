import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import PageHeader from '../components/layout/PageHeader';
import SectionTitle from '../components/common/SectionTitle';
import { useCatalog } from '../context/CatalogContext';
import EmptyState from '../components/common/EmptyState';
import SaveControls from '../components/common/SaveControls';
import { media } from '../data/media';

export default function Discoveries() {
  const discoveries = useCatalog('discoveries');
  const [selectedId, setSelectedId] = useState('heliocentric-model');
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) setSelectedId(hash.slice(1));
  }, [hash]);
  const selected = discoveries.find((item) => item.id === selectedId) || discoveries[0];
  if (!selected) return <><PageHeader eyebrow="THE IDEAS THAT CHANGED EVERYTHING" title="Great discoveries." image={media.nebula} breadcrumb="Discoveries" /><section className="section-space"><div className="container"><EmptyState title="No discoveries published yet" /></div></section></>;
  return <>
    <PageHeader eyebrow="THE IDEAS THAT CHANGED EVERYTHING" title="Great discoveries." description="Follow the observations and breakthroughs that reshaped our place in the cosmos." image={media.nebula} imagePosition="60% center" breadcrumb="Discoveries" />
    <section className="section-space discoveries-intro"><div className="container split-editorial"><div><span className="eyebrow"><span className="eyebrow-line" /> CENTURIES OF CURIOSITY</span><h2>Questions become breakthroughs.</h2></div><div><p>Science advances when ideas are tested against evidence. From planetary orbits to gravitational waves, each discovery opened new questions and new ways to explore.</p><p>Choose a moment on the timeline to see what changed.</p></div></div></section>
    <section className="section-space discoveries-timeline-section"><div className="container"><SectionTitle eyebrow="A HISTORY OF LOOKING UP" title="The discovery timeline" description="Select a milestone to explore its context and impact." /><div className="discovery-layout"><div className="discovery-list">{discoveries.map((item) => <button key={item.id} type="button" className={selected.id === item.id ? 'active' : ''} onClick={() => setSelectedId(item.id)} aria-pressed={selected.id === item.id} id={item.id}><span>{item.year}</span><strong>{item.title}</strong><ArrowUpRight size={17} /></button>)}</div><article className="discovery-detail" key={selected.id}><span className="eyebrow"><span className="eyebrow-line" /> {selected.category.toUpperCase()}</span><strong className="discovery-year">{selected.year}</strong><h3>{selected.title}<span>.</span></h3><span className="discovery-person">{selected.person}</span><p>{selected.description}</p><div className="discovery-impact"><span>WHY IT MATTERS</span><p>{selected.impact}</p></div><SaveControls type="discoveries" slug={selected.id} /></article></div><Link to="/equations" className="text-link section-end-link">Explore the science behind the discoveries <ArrowUpRight size={17} /></Link></div></section>
  </>;
}