import { useEffect, useRef, useState } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';

const stats = [
  { value: 8, suffix: '', label: 'Planets' },
  { value: 890, suffix: '+', label: 'Known moons' },
  { value: 6000, suffix: '+', label: 'Confirmed exoplanets' },
  { value: 100, suffix: 'B+', label: 'Estimated galaxies' },
  { value: 10, suffix: '+', label: 'Missions to explore' },
  { value: 6, suffix: '', label: 'Astronaut stories' },
];

function AnimatedStat({ value, suffix, label }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-30px' });
  const reduceMotion = useReducedMotion();
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!inView) return undefined;
    if (reduceMotion) { setCount(value); return undefined; }
    const controls = animate(0, value, { duration: 1.6, ease: 'easeOut', onUpdate: (latest) => setCount(Math.round(latest)) });
    return () => controls.stop();
  }, [inView, value, reduceMotion]);
  return <div className="stat-item" ref={ref}><strong>{count.toLocaleString()}{suffix}</strong><span>{label}</span></div>;
}

export default function Stats() {
  return <section className="stats-section" aria-labelledby="stats-title"><div className="container"><div className="stats-intro"><span className="eyebrow"><span className="eyebrow-line" /> BY THE NUMBERS</span><h2 id="stats-title">A universe of possibilities.</h2><p>There is always more to discover. Counts are approximate and change as science advances.</p></div><div className="stats-grid">{stats.map((item) => <AnimatedStat key={item.label} {...item} />)}</div></div></section>;
}