import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import SectionTitle from '../common/SectionTitle';
import ImageWithFallback from '../common/ImageWithFallback';
import { exploreTopics } from '../../data/explore';
import { media } from '../../data/media';

export default function ExploreSection() {
  const reduceMotion = useReducedMotion();
  return <section className="section-space explore-section"><div className="container">
    <SectionTitle eyebrow="CHOOSE YOUR PATH" title="Explore the Cosmos" description="From our neighboring worlds to the edges of the observable universe, choose where your curiosity takes you." />
    <div className="explore-grid">{exploreTopics.map((topic, index) => <motion.div key={topic.title} initial={reduceMotion ? false : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.5, delay: (index % 4) * 0.07 }}>
      <Link className="explore-card" to={topic.to}>
        <ImageWithFallback src={topic.image} fallbackSrc={media.galaxy} alt={`${topic.title} in space`} style={{ objectPosition: topic.position || 'center' }} />
        <span className="explore-card-gradient" aria-hidden="true" />
        <span className="explore-card-content"><span className="explore-card-title">{topic.title}</span><span className="explore-card-description">{topic.description}</span><span className="explore-card-link">Explore <ArrowUpRight size={16} /></span></span>
      </Link>
    </motion.div>)}</div>
  </div></section>;
}