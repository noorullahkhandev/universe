import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function PageHeader({ title, eyebrow, description, image, imagePosition = 'center', breadcrumb, className = '' }) {
  return <section className={`page-hero ${className}`}>
    {image && <div className="page-hero-image" style={{ backgroundImage: `url('${image}')`, backgroundPosition: imagePosition }} aria-hidden="true" />}
    <div className="page-hero-overlay" aria-hidden="true" />
    <div className="container page-hero-content">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><ChevronRight size={13} aria-hidden="true" /><span aria-current="page">{breadcrumb || title}</span></nav>
      {eyebrow && <span className="eyebrow"><span className="eyebrow-line" /> {eyebrow}</span>}
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </div>
  </section>;
}