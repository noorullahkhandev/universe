import { Link } from 'react-router-dom';
import { ArrowLeft, Orbit } from 'lucide-react';

export default function NotFound() {
  return <section className="not-found-page"><div className="container not-found-inner"><span className="not-found-orbit"><Orbit size={47} strokeWidth={1} /></span><span className="eyebrow"><span className="eyebrow-line" /> LOST IN SPACE</span><h1>404<span>.</span></h1><h2>This page is in another galaxy.</h2><p>The coordinates may have changed. Let's get you back to a place worth exploring.</p><Link to="/" className="button button-primary"><ArrowLeft size={17} /> Back to home</Link></div></section>;
}