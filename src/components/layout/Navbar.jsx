import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, ChevronDown, Menu, Search, X, Orbit, UserRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const primaryLinks = [
  { label: 'Home', to: '/' },
  { label: 'Live', to: '/live' },
  { label: 'Solar System', to: '/solar-system' },
  { label: 'Universe', to: '/universe' },
  { label: 'Missions', to: '/missions' },
  { label: 'Discoveries', to: '/discoveries' },
  { label: 'News', to: '/news' },
  { label: 'About', to: '/about' },
];

const exploreLinks = [
  { label: 'Planets', to: '/planets' }, { label: 'Moons', to: '/moons' },
  { label: 'Satellites', to: '/satellites' }, { label: 'Stars', to: '/stars' },
  { label: 'Black Holes', to: '/black-holes' }, { label: 'Galaxies', to: '/galaxies' },
  { label: 'Astronauts', to: '/astronauts' }, { label: 'Space Missions', to: '/missions' },
  { label: 'Equations', to: '/equations' },
];

export default function Navbar() {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileExploreOpen, setMobileExploreOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
    setDropdownOpen(false);
    setMobileExploreOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClick = (event) => { if (!dropdownRef.current?.contains(event.target)) setDropdownOpen(false); };
    const onKey = (event) => { if (event.key === 'Escape') { setDropdownOpen(false); setMenuOpen(false); } };
    document.addEventListener('pointerdown', onClick);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onClick); document.removeEventListener('keydown', onKey); };
  }, []);

  useEffect(() => {
    document.body.classList.toggle('mobile-menu-open', menuOpen);
    return () => document.body.classList.remove('mobile-menu-open');
  }, [menuOpen]);

  const navLink = ({ isActive }) => `nav-link ${isActive ? 'active' : ''}`;

  return (
    <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
      <div className="container nav-inner">
        <Link className="brand" to="/" aria-label="UNIVERSE home">
          <span className="brand-mark"><Orbit size={23} strokeWidth={1.7} aria-hidden="true" /></span>
          <span>UNIVERSE<span className="brand-period">.</span></span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          <NavLink to="/" end className={navLink}>Home</NavLink>
          <div className="nav-dropdown" ref={dropdownRef}>
            <button type="button" className={`nav-link nav-dropdown-trigger ${dropdownOpen ? 'active' : ''}`} aria-expanded={dropdownOpen} aria-controls="explore-menu" onClick={() => setDropdownOpen(!dropdownOpen)}>
              Explore <ChevronDown size={14} className={dropdownOpen ? 'chevron-open' : ''} />
            </button>
            {dropdownOpen && <div id="explore-menu" className="dropdown-panel">
              <span className="dropdown-label">CHOOSE A DESTINATION</span>
              <div className="dropdown-grid">{exploreLinks.map((link) => <NavLink key={link.to + link.label} to={link.to} className="dropdown-item" onClick={() => setDropdownOpen(false)}>{link.label}<ArrowUpRight size={14} aria-hidden="true" /></NavLink>)}</div>
            </div>}
          </div>
          {primaryLinks.slice(1).map((link) => <NavLink key={link.to} to={link.to} className={navLink}>{link.label}</NavLink>)}
        </nav>
        <div className="nav-actions">
          <Link to="/search" className="nav-search" aria-label="Search UNIVERSE"><Search size={20} strokeWidth={1.8} /></Link>
          <Link to={user ? '/account' : '/login'} className="nav-search nav-account-icon" aria-label={user ? 'My account' : 'Sign in'} title={user ? 'My account' : 'Sign in'}><UserRound size={19} strokeWidth={1.8} /></Link>
          <Link to="/planets" className="nav-cta">Explore <ArrowUpRight size={16} /></Link>
          <button type="button" className="menu-toggle" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={24} /> : <Menu size={24} />}</button>
        </div>
      </div>
      {menuOpen && <div className="mobile-backdrop" onClick={() => setMenuOpen(false)} />}
      <nav id="mobile-navigation" className={`mobile-nav ${menuOpen ? 'open' : ''}`} aria-label="Mobile navigation" inert={!menuOpen}>
        <div className="mobile-nav-top"><span>MENU / EXPLORE</span><button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={21} /></button></div>
        <NavLink to="/" end>Home</NavLink>
        <button type="button" className="mobile-explore-toggle" onClick={() => setMobileExploreOpen(!mobileExploreOpen)} aria-expanded={mobileExploreOpen}>Explore <ChevronDown size={17} className={mobileExploreOpen ? 'chevron-open' : ''} /></button>
        {mobileExploreOpen && <div className="mobile-sublinks">{exploreLinks.map((link) => <NavLink key={link.to + link.label} to={link.to}>{link.label}</NavLink>)}</div>}
        {primaryLinks.slice(1).map((link) => <NavLink key={link.to} to={link.to}>{link.label}</NavLink>)}
        <NavLink to="/search" className="mobile-search-link"><Search size={18} /> Search the cosmos</NavLink>
        <NavLink to={user ? '/account' : '/login'} className="mobile-search-link"><UserRound size={18} /> {user ? 'My account' : 'Sign in'}</NavLink>
        {user?.role === 'admin' && <NavLink to="/admin" className="mobile-search-link">Admin studio</NavLink>}
      </nav>
    </header>
  );
}