import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import PageHeader from '../components/layout/PageHeader';
import SectionTitle from '../components/common/SectionTitle';
import FilterTabs from '../components/common/FilterTabs';
import EmptyState from '../components/common/EmptyState';
import SaveControls from '../components/common/SaveControls';
import { equationFields } from '../data/equations';
import { useCatalog } from '../context/CatalogContext';
import { media } from '../data/media';

export default function Equations() {
  const equations = useCatalog('equations');
  const [field, setField] = useState('All');
  const [openId, setOpenId] = useState('gravity');
  const { hash } = useLocation();
  useEffect(() => {
    const match = equations.find((item) => `#${item.id}` === hash);
    if (match) { setField('All'); setOpenId(match.id); }
  }, [hash]);
  const visible = field === 'All' ? equations : equations.filter((item) => item.field === field);
  return <>
    <PageHeader eyebrow="THE LANGUAGE OF SPACE" title="Astronomy equations." description="The universe follows patterns. These essential ideas help us describe motion, energy, distance, and light." image={media.galaxy} imagePosition="72% center" breadcrumb="Equations" />
    <section className="section-space equations-intro"><div className="container split-editorial"><div><span className="eyebrow"><span className="eyebrow-line" /> NO ADVANCED MATH REQUIRED</span><h2>Big ideas, made understandable.</h2></div><div><p>Equations are shortcuts for relationships we observe in nature. Select one below to see what each symbol means and how astronomers use it.</p><p>The examples are simplified for learning; real systems may require additional physics.</p></div></div></section>
    <section className="section-space"><div className="container"><SectionTitle eyebrow="THE TOOLKIT" title="Explore the equations" description="Filter by topic and expand any equation for a plain-language explanation and real example." /><div className="catalog-toolbar"><FilterTabs items={equationFields} value={field} onChange={setField} label="Filter equations" /><span>{visible.length} EQUATION{visible.length !== 1 ? 'S' : ''}</span></div>{visible.length ? <div className="equation-list">{visible.map((item, index) => <article className={`equation-item ${openId === item.id ? 'open' : ''}`} key={item.id} id={item.id}><button type="button" className="equation-trigger" onClick={() => setOpenId(openId === item.id ? '' : item.id)} aria-expanded={openId === item.id}><span className="equation-number">{String(index + 1).padStart(2, '0')}</span><span className="equation-main"><small>{item.field}</small><strong>{item.name}</strong></span><span className="equation-formula">{item.formula}</span><ChevronDown size={20} className={openId === item.id ? 'chevron-open' : ''} /></button>{openId === item.id && <div className="equation-expanded"><p>{item.summary}</p><div className="equation-detail-grid"><div><span className="small-label">THE VARIABLES</span><dl>{item.variables.map(([symbol, meaning]) => <div key={symbol}><dt>{symbol}</dt><dd>{meaning}</dd></div>)}</dl></div><div><span className="small-label">IN THE REAL UNIVERSE</span><p>{item.example}</p></div></div><SaveControls type="equations" slug={item.id} /></div>}</article>)}</div> : <EmptyState title="No equations in this category" description="Try another topic or return later." />}</div></section>
  </>;
}