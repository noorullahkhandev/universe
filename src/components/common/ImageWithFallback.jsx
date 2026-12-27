import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';

export default function ImageWithFallback({ src, alt, className = '', fallbackSrc, ...props }) {
  const [failed, setFailed] = useState(false);
  const [fallbackFailed, setFallbackFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    setFallbackFailed(false);
  }, [src, fallbackSrc]);

  if (!src || (failed && (!fallbackSrc || fallbackFailed))) {
    return <div className={`image-fallback ${className}`} role="img" aria-label={alt || 'Image unavailable'}><ImageOff size={25} strokeWidth={1.5} /><span>Image unavailable</span></div>;
  }

  return (
    <img
      src={failed ? fallbackSrc : src}
      alt={alt || ''}
      className={className}
      loading="lazy"
      onError={() => failed ? setFallbackFailed(true) : setFailed(true)}
      {...props}
    />
  );
}