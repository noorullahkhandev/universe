import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import Hero from '../components/home/Hero';
import Stats from '../components/home/Stats';
import ExploreSection from '../components/home/ExploreSection';
import { FeaturedMissions, ImageFeature, AstronomyFacts } from '../components/home/FeaturedSection';
import OrbitDiagram from '../components/solar/OrbitDiagram';
import NewsCard from '../components/cards/NewsCard';
import SectionTitle from '../components/common/SectionTitle';
import Button from '../components/common/Button';
import EarthFeed from '../components/live/EarthFeed';
import { useCatalog } from '../context/CatalogContext';
import { media } from '../data/media';

export default function Home() {
  const news = useCatalog('news');
  return <>
    <Hero />
    <Stats />
    <ExploreSection />
    <section className="section-space solar-preview"><div className="container"><SectionTitle eyebrow="OUR COSMIC NEIGHBORHOOD" title="A closer look at home" description="One star. Eight planets. An incredible collection of worlds to discover." action={<Link to="/solar-system" className="text-link">Explore the solar system <ArrowUpRight size={17} /></Link>} /><OrbitDiagram compact /></div></section>
    <EarthFeed compact />
    <FeaturedMissions />
    <ImageFeature eyebrow="BEYOND THE EVENT HORIZON" title="Where gravity rewrites the rules." description="Black holes challenge what we think we know about space and time. Discover the science behind these extraordinary places." image={media.blackHole} to="/black-holes" linkText="Explore black holes" className="blackhole-feature" />
    <ImageFeature eyebrow="ISLANDS OF STARS" title="A galaxy of possibilities." description="Travel from our Milky Way to distant star systems and see how galaxies shape the universe around us." image={media.galaxy} to="/galaxies" linkText="Explore galaxies" className="galaxy-feature" />
    <AstronomyFacts />
    <section className="section-space home-news"><div className="container"><SectionTitle eyebrow="THE COSMIC JOURNAL" title="Stories from the frontier" description="Beginner-friendly space stories and explainers, curated for the curious." action={<Link to="/news" className="text-link">All stories <ArrowUpRight size={17} /></Link>} /><div className="news-grid">{news.slice(0, 3).map((article) => <NewsCard key={article.id} article={article} />)}</div><p className="sample-note">Editorial explainers. Visit Space News for a live feed from the backend.</p></div></section>
    <section className="call-section"><div className="container call-inner"><span className="eyebrow"><span className="eyebrow-line" /> THE JOURNEY CONTINUES</span><h2>The universe is waiting<span>.</span></h2><p>There is always another world to discover and another question worth asking.</p><Button to="/solar-system">Begin your exploration</Button></div></section>
  </>;
}