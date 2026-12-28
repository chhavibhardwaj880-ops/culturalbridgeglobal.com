import { useState } from 'react';
import { Package } from 'lucide-react';

interface ProductImageProps {
  src: string;
  alt: string;
  title?: string;
  className?: string;
  imgClassName?: string;
}

export function ProductImage({
  src,
  alt,
  title,
  className = '',
  imgClassName = '',
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EEE7DC] text-[#5C5349] p-6 text-center select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <Package className="w-8 h-8 mb-3 stroke-[1.35] text-[#9B7545]" aria-hidden="true" />
        {title ? (
          <span className="font-display text-sm text-[#29241F] max-w-[180px] leading-snug">
            {title}
          </span>
        ) : (
          <span className="text-xs tracking-wide text-[#5C5349]">Preview image unavailable</span>
        )}
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-[#EEE7DC] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover object-center ${imgClassName}`}
      />
    </div>
  );
}
