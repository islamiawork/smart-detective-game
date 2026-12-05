import React, { useState } from 'react';
import { Search } from 'lucide-react';

interface DetectiveImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const DetectiveImage: React.FC<DetectiveImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#19233D]/80 border border-[#F5C451]/30 rounded-2xl p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Search className="w-10 h-10 text-[#F5C451] mb-2" />
        <span className="text-sm font-bold text-white/90">{fallbackLabel || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`object-contain select-none pointer-events-none ${className}`}
      draggable={false}
    />
  );
};
