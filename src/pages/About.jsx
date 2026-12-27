import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import SectionTitle from '../components/common/SectionTitle';
import Button from '../components/common/Button';
import { media } from '../data/media';

const principles = [
  { number: '01', title: 'Our vision', text: 'A world where anyone can look up, ask a question, and find an inviting way to understand the answer.' },
  { number: '02', title: 'Our mission', text: 'To make astronomy easier, more interactive and accessible for everyone.' },
  { number: '03', title: 'Education first', text: 'Clear explanations, useful context, and honest uncertainty matter more than jargon or spectacle.' },
  { number: '04', title: 'Built to grow', text: 'React, Express, and MongoDB work together to keep educational topics, personal libraries, and community notes connected.' },
];

const futurePlans = [
  'AI Astronomy Assistant', 'Predicted satellite passes', 'Interactive star map',
  '3D solar system', 'Guided learning paths and quizzes', 'More NASA data sources',
  'Multilingual content', 'Accessibility research tools', 'Offline field guide',
];

export default function About() {
  return <>
    <PageHeader eyebrow="A NEW WAY TO LOOK UP" title="About UNIVERSE." description="An educational space for big questions, small discoveries, and everything in between." image={media.hero} imagePosition="68% center" breadcrumb="About" />
    <section className="section-space about-story-section"><div className="container about-story-layout"><div><span className="eyebrow"><span className="eyebrow-line" /> WHY WE EXIST</span><h2>Curiosity belongs to everyone.</h2></div><div><p>UNIVERSE is an astronomy explorer created to make the science of space feel accessible without losing the wonder that makes it extraordinary.</p><p>There is a lot to learn: planets and moons close to home, stars and galaxies unimaginably far away, and missions that connect our questions to real evidence. UNIVERSE brings these stories together in one place.</p><p>Its connected platform lets explorers keep a personal library, track learning, ask questions, and browse curated content alongside current space stories.</p></div></div></section>
    <section className="section-space about-principles-section"><div className="container"><SectionTitle eyebrow="WHAT GUIDES US" title="Built for the curious mind" description="Good science communication makes room for both clear answers and open questions." /><div className="principle-grid">{principles.map((item) => <div className="principle-item" key={item.number}><span>{item.number}</span><h3>{item.title}</h3><p>{item.text}</p></div>)}</div></div></section>
    <section className="section-space about-future-section"><div className="container about-future-layout"><div><span className="eyebrow"><span className="eyebrow-line" /> WHAT COMES NEXT</span><h2>We are just getting started.</h2><p>Today, React connects to an Express API backed by MongoDB. Accounts, favorites, progress, moderated comments, admin publishing, NASA imagery, near-real-time Earth images, orbital tracking, and space news are available when the server is running. These ideas are next on the horizon.</p><div className="architecture-line"><span>React frontend</span><ArrowUpRight size={16} /><span>Express API</span><ArrowUpRight size={16} /><span>MongoDB</span></div></div><div className="future-list"><span className="small-label">THE ROADMAP / PLANNED</span>{futurePlans.map((plan, index) => <div key={plan}><span>{String(index + 1).padStart(2, '0')}</span><strong>{plan}</strong></div>)}</div></div></section>
    <section className="about-end-section"><div className="container"><h2>Keep asking bigger questions.</h2><p>Every discovery starts with the decision to explore.</p><div><Button to="/solar-system">Start exploring</Button><Link to="/contact" className="text-link">Get in touch <ArrowUpRight size={17} /></Link></div></div></section>
  </>;
}