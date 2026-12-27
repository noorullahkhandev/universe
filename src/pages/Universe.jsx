import { useState } from 'react';
import { ChevronDown, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/layout/PageHeader';
import SectionTitle from '../components/common/SectionTitle';
import EmptyState from '../components/common/EmptyState';
import SaveControls from '../components/common/SaveControls';
import ObservationPanel from '../components/live/ObservationPanel';
import { useCatalog } from '../context/CatalogContext';
import { media } from '../data/media';

export default function Universe() {
  const cosmicTimeline = useCatalog('cosmic-timeline');
  const universeTopics = useCatalog('universe-topics');
  const [momentId, setMomentId] = useState('big-bang');
  const moment = cosmicTimeline.find((item) => item.id === momentId) || cosmicTimeline[0];
  const [openTopic, setOpenTopic] = useState('big-bang');
  return <>
    <PageHeader eyebrow="THE BIGGEST QUESTIONS" title="The universe." description="From the first light to the galaxies of today, follow the story of space, time, and everything within them." image={media.galaxy} imagePosition="64% center" breadcrumb="Universe" />
    <section className="section-space universe-intro-section"><div className="container split-editorial"><div><span className="eyebrow"><span className="eyebrow-line" /> THE COSMIC STORY</span><h2>13.8 billion years in the making.</h2></div><div><p>The observable universe began in a hot, dense state and has been expanding and evolving ever since. Telescopes let us look backward in time because light takes time to travel.</p><p>Our picture is built from evidence, and some of its biggest questions, including the nature of dark matter and dark energy, are still open.</p></div></div></section>
    <section className="section-space cosmic-timeline-section"><div className="container"><SectionTitle eyebrow="THROUGH COSMIC TIME" title="A timeline of everything" description="Select a milestone to follow the universe from its earliest moments to today." />{moment ? <div className="cosmic-timeline-layout"><div className="cosmic-timeline-list">{cosmicTimeline.map((item, index) => <button key={item.id} type="button" className={moment.id === item.id ? 'active' : ''} onClick={() => setMomentId(item.id)} aria-pressed={moment.id === item.id}><span className="timeline-point" /><span><small>0{index + 1} / {item.time}</small><strong>{item.name}</strong></span></button>)}</div><div className="cosmic-timeline-detail" key={moment.id}><span className="eyebrow"><span className="eyebrow-line" /> {moment.time.toUpperCase()}</span><h3>{moment.name}<span>.</span></h3><p>{moment.description}</p><div className="timeline-art" aria-hidden="true"><span /><span /><span /></div></div></div> : <EmptyState title="No cosmic timeline published yet" />}</div></section>
    <section className="section-space universe-topics-section"><div className="container"><SectionTitle eyebrow="GO DEEPER" title="The ideas that shape our cosmos" description="Explore the evidence, the questions, and what scientists are still trying to understand." />{universeTopics.length ? <div className="universe-topic-list">{universeTopics.map((item, index) => <div className="universe-topic" key={item.id} id={item.id}><button type="button" aria-expanded={openTopic === item.id} onClick={() => setOpenTopic(openTopic === item.id ? '' : item.id)}><span>0{index + 1}</span><strong>{item.name}</strong><ChevronDown size={19} className={openTopic === item.id ? 'chevron-open' : ''} /></button>{openTopic === item.id && <div className="universe-topic-expanded"><p>{item.description}</p><SaveControls type="universe-topics" slug={item.id} /></div>}</div>)}</div> : <EmptyState title="No universe topics published yet" />}<p className="data-note">Multiverse models are speculative; they have not been directly observed.</p><Link to="/equations" className="text-link section-end-link">Explore the equations behind it <ArrowUpRight size={17} /></Link></div></section>
    <ObservationPanel title="The universe in observed light." description="Explore telescope images and NASA records, with dates. Looking into deep space also means looking into the past." initialQuery="Webb deep field" options={['Webb deep field', 'galaxy cluster', 'cosmic microwave background', 'star formation']} />
  </>;
}