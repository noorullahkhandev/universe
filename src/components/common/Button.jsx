import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export default function Button({ to, children, variant = 'primary', icon = true, className = '', ...props }) {
  const classes = `button button-${variant} ${className}`.trim();
  const content = <>{children}{icon && <ArrowUpRight size={17} strokeWidth={1.8} aria-hidden="true" />}</>;

  if (to) return <Link to={to} className={classes} {...props}>{content}</Link>;
  return <button className={classes} {...props}>{content}</button>;
}