import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Orbit } from 'lucide-react';

const columns = [
  { title: 'Explore', links: [['Solar System', '/solar-system'], ['Planets', '/planets'], ['Moons', '/moons'], ['Stars', '/stars'], ['Galaxies', '/galaxies']] },
  { title: 'Resources', links: [['Live Tracking', '/live'], ['The Universe', '/universe'], ['Space Missions', '/missions'], ['Discoveries', '/discoveries'], ['Equations', '/equations'], ['Space News', '/news']] },
  { title: 'Company', links: [['About UNIVERSE', '/about'], ['Contact', '/contact'], ['My Account', '/account'], ['Search', '/search'], ['Astronauts', '/astronauts']] },
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand-block">
          <Link className="brand footer-brand" to="/" aria-label="UNIVERSE home"><span className="brand-mark"><Orbit size={23} strokeWidth={1.7} /></span><span>UNIVERSE<span className="brand-period">.</span></span></Link>
          <p>Explore. Discover. Understand the Universe.</p>
          <Link to="/contact" className="footer-contact">Let's connect <ArrowUpRight size={17} /></Link>
        </div>
        {columns.map((column) => <div className="footer-column" key={column.title}><h3>{column.title}</h3>{column.links.map(([label, href]) => <Link key={href} to={href}>{label}</Link>)}</div>)}
        <div className="footer-column footer-social"><h3>Social</h3><a href="https://www.instagram.com/nasa/" target="_blank" rel="noreferrer">NASA Instagram <ArrowUpRight size={13} /></a><a href="https://www.youtube.com/@NASA" target="_blank" rel="noreferrer">NASA YouTube <ArrowUpRight size={13} /></a><a href="https://www.instagram.com/europeanspaceagency/" target="_blank" rel="noreferrer">ESA Instagram <ArrowUpRight size={13} /></a><p>Follow real space science.</p></div>
      </div>
      <div className="container footer-bottom"><span>© 2027 UNIVERSE. Created by NOORULLAH. Explore beyond the ordinary.</span><Link to="/">Back to the beginning <ArrowRight size={14} /></Link></div>
    </footer>
  );
}