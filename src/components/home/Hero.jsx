import { useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import Button from '../common/Button';
import { media } from '../../data/media';

export default function Hero() {
  const heroRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const onPointerMove = (event) => {
    if (!heroRef.current || reduceMotion || event.pointerType === 'touch') return;
    const box = heroRef.current.getBoundingClientRect();
    heroRef.current.style.setProperty('--parallax-x', `${((event.clientX - box.left) / box.width - 0.5) * -14}px`);
    heroRef.current.style.setProperty('--parallax-y', `${((event.clientY - box.top) / box.height - 0.5) * -10}px`);
  };

  return <section className="home-hero" ref={heroRef} onPointerMove={onPointerMove} onPointerLeave={() => { if (heroRef.current) { heroRef.current.style.setProperty('--parallax-x', '0px'); heroRef.current.style.setProperty('--parallax-y', '0px'); } }}>
    <div className="hero-image" style={{ backgroundImage: `url(${media.hero})` }} aria-hidden="true" />
    <div className="hero-stars" aria-hidden="true" />
    <div className="hero-shade" aria-hidden="true" />
    <div className="container hero-content">
      <motion.div initial={reduceMotion ? false : { opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}>
        <span className="hero-eyebrow"><span className="live-dot" /> YOUR WINDOW TO THE UNIVERSE</span>
        <div className="hero-brand">UNIVERSE<span>.</span></div>
        <h1>Explore the Universe</h1>
        <p>Discover planets, stars, galaxies, black holes, missions and the mysteries of space.</p>
        <div className="hero-actions"><Button to="/planets">Start Exploring</Button><Button to="/universe" variant="outline">Discover the Universe</Button></div>
      </motion.div>
    </div>
    <div className="hero-bottom-line" aria-hidden="true" />
  </section>;
}