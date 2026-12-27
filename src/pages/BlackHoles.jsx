import { useState } from 'react';
import { AlertCircle, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/layout/PageHeader';
import SectionTitle from '../components/common/SectionTitle';
import FilterTabs from '../components/common/FilterTabs';
import EmptyState from '../components/common/EmptyState';
import SaveControls from '../components/common/SaveControls';
import ObservationPanel from '../components/live/ObservationPanel';
import { useCatalog } from '../context/CatalogContext';
import { media } from '../data/media';

export default function BlackHoles() {
  const blackHoleTopics = useCatalog('blackhole-topics');
  const blackHoleTypes = useCatalog('blackhole-types');
  const famousBlackHoles = useCatalog('famous-blackholes');
  const [topicId, setTopicId] = useState('event-horizon');
  const [typeId, setTypeId] = useState('stellar');
  const topic = blackHoleTopics.find((item) => item.id === topicId) || blackHoleTopics[0];
  const type = blackHoleTypes.find((item) => item.id === typeId) || blackHoleTypes[0];
  return <>
    <PageHeader eyebrow="THE EDGE OF WHAT WE KNOW" title="Black holes." description="Where gravity grows so strong that even light cannot escape. Explore the science beyond the mystery." image={media.blackHole} imagePosition="67% center" breadcrumb="Black Holes" />
    <section className="section-space blackhole-intro"><div className="container split-editorial"><div><span className="eyebrow"><span className="eyebrow-line" /> EXTREME GRAVITY</span><h2>What is a black hole?</h2></div><div><p>A black hole is a region of space bounded by an event horizon: cross that boundary and no signal can reach distant observers. Black holes are not holes in a surface; they are objects described by gravity and space-time.</p><p>We cannot see a black hole directly, but we can study hot material nearby, stars orbiting it, and gravitational waves from mergers.</p></div></div></section>
    <section className="section-space blackhole-anatomy-section"><div className="container"><SectionTitle eyebrow="ANATOMY OF THE INVISIBLE" title="Get closer to the edge" description="Select a concept to understand what astronomers mean when they talk about black holes." />{topic ? <div className="blackhole-anatomy"><div className="blackhole-anatomy-menu">{blackHoleTopics.map((item, index) => <button key={item.id} type="button" className={topic.id === item.id ? 'active' : ''} onClick={() => setTopicId(item.id)} aria-pressed={topic.id === item.id}><span>0{index + 1}</span><strong>{item.name}</strong><ArrowUpRight size={17} /></button>)}</div><div className="blackhole-anatomy-view"><div className="blackhole-anatomy-image" style={{ backgroundImage: `url('${media.blackHole}')` }} role="img" aria-label="Artist's visualization of a black hole and its accretion disk" /><div className="blackhole-anatomy-copy" key={topic.id}><span className="small-label">EXPLAINED / {topic.name.toUpperCase()}</span><h3>{topic.name}</h3><p>{topic.description}</p><SaveControls type="blackhole-topics" slug={topic.id} /></div></div></div> : <EmptyState title="No black-hole lessons published yet" />}</div></section>
    <section className="section-space blackhole-types-section"><div className="container"><SectionTitle eyebrow="NOT ALL THE SAME" title="Three scales of darkness" description="Black holes range from stellar remnants to giants at galactic centers." />{type ? <><FilterTabs items={blackHoleTypes.map((item) => item.name)} value={type.name} onChange={(name) => setTypeId(blackHoleTypes.find((item) => item.name === name)?.id)} label="Black hole types" /><div className="blackhole-type-detail" key={type.id}><div><span className="small-label">BLACK HOLE CLASS</span><h3>{type.name}</h3></div><div><strong>{type.range}</strong><p>{type.description}</p></div></div></> : <EmptyState title="No black-hole classes published yet" />}<div className="science-note"><AlertCircle size={23} aria-hidden="true" /><div><strong>Black holes are not cosmic vacuum cleaners.</strong><p>From far away, their gravity acts like that of any object with the same mass. An object must come very close, or lose orbital energy, to fall in.</p></div></div></div></section>
    <section className="section-space"><div className="container"><SectionTitle eyebrow="REAL COSMIC OBJECTS" title="Black holes we know" description="Scientists find them through the light and motion of nearby matter and, increasingly, through gravitational waves." />{famousBlackHoles.length ? <div className="editorial-rows">{famousBlackHoles.map((item, index) => <div className="editorial-row" key={item.id || item.name}><span>0{index + 1}</span><div><h3>{item.name}</h3><p>{item.detail}</p></div><div className="editorial-row-meta"><strong>{item.mass}</strong><small>{item.location}</small></div></div>)}</div> : <EmptyState title="No black-hole profiles published yet" />}<Link to="/universe" className="text-link section-end-link">Continue into the universe <ArrowUpRight size={17} /></Link></div></section>
    <ObservationPanel title="Imaging the invisible." description="Telescopes observe glowing material and nearby effects, not live pictures from inside a black hole. Browse NASA's dated archive records." initialQuery="black hole" options={['black hole', 'M87 black hole', 'Sagittarius A', 'accretion disk']} />
  </>;
}