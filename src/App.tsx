import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Home from './pages/Home';
import SolarSystem from './pages/SolarSystem';
import Planets from './pages/Planets';
import PlanetDetails from './pages/PlanetDetails';
import Moons from './pages/Moons';
import Satellites from './pages/Satellites';
import Stars from './pages/Stars';
import BlackHoles from './pages/BlackHoles';
import Galaxies from './pages/Galaxies';
import Universe from './pages/Universe';
import Missions from './pages/Missions';
import Astronauts from './pages/Astronauts';
import Discoveries from './pages/Discoveries';
import Equations from './pages/Equations';
import News from './pages/News';
import Search from './pages/Search';
import About from './pages/About';
import Contact from './pages/Contact';
import Auth from './pages/Auth';
import Account from './pages/Account';
import Admin from './pages/Admin';
import Live from './pages/Live';
import NotFound from './pages/NotFound';
import { CatalogProvider } from './context/CatalogContext';
import { AuthProvider } from './context/AuthContext';
import { LibraryProvider } from './context/LibraryContext';

const pageTitles = new Map(Object.entries({
  '/': 'Explore the Universe', '/solar-system': 'Solar System', '/planets': 'Planets',
  '/moons': 'Moons', '/satellites': 'Satellites', '/stars': 'Stars',
  '/black-holes': 'Black Holes', '/galaxies': 'Galaxies', '/universe': 'Universe',
  '/missions': 'Space Missions', '/astronauts': 'Astronauts', '/discoveries': 'Discoveries',
  '/equations': 'Astronomy Equations', '/news': 'Space News', '/search': 'Search',
  '/about': 'About', '/contact': 'Contact', '/login': 'Sign In',
  '/register': 'Create Account', '/account': 'My Account', '/admin': 'Admin Studio',
  '/live': 'Live Satellite Tracking',
}));

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const title = pathname.startsWith('/planets/')
      ? `${pathname.split('/')[2]?.replace(/^./, (letter) => letter.toUpperCase())} | Planet Explorer`
      : pageTitles.get(pathname) || 'Page Not Found';
    document.title = `UNIVERSE | ${title}`;
    if (hash) {
      let timer = 0;
      let attempts = 0;
      const scrollToTarget = () => {
        const target = document.getElementById(hash.slice(1));
        if (target) target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
        else if (attempts++ < 10) timer = window.setTimeout(scrollToTarget, 180);
        else window.scrollTo(0, 0);
      };
      timer = window.setTimeout(scrollToTarget, 120);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return <BrowserRouter><CatalogProvider><AuthProvider><LibraryProvider>
    <a href="#main-content" className="skip-link">Skip to content</a>
    <ScrollManager />
    <Navbar />
    <main id="main-content"><Routes>
      <Route path="/" element={<Home />} />
      <Route path="/live" element={<Live />} />
      <Route path="/solar-system" element={<SolarSystem />} />
      <Route path="/planets" element={<Planets />} />
      <Route path="/planets/:id" element={<PlanetDetails />} />
      <Route path="/moons" element={<Moons />} />
      <Route path="/satellites" element={<Satellites />} />
      <Route path="/stars" element={<Stars />} />
      <Route path="/black-holes" element={<BlackHoles />} />
      <Route path="/galaxies" element={<Galaxies />} />
      <Route path="/universe" element={<Universe />} />
      <Route path="/missions" element={<Missions />} />
      <Route path="/astronauts" element={<Astronauts />} />
      <Route path="/discoveries" element={<Discoveries />} />
      <Route path="/equations" element={<Equations />} />
      <Route path="/news" element={<News />} />
      <Route path="/search" element={<Search />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/login" element={<Auth mode="login" />} />
      <Route path="/register" element={<Auth mode="register" />} />
      <Route path="/account" element={<Account />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="*" element={<NotFound />} />
    </Routes></main>
    <Footer />
  </LibraryProvider></AuthProvider></CatalogProvider></BrowserRouter>;
}
