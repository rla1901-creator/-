import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface HistoricalImageProps {
  src?: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}

export const HistoricalImage: React.FC<HistoricalImageProps> = ({
  src,
  alt,
  fallbackTitle,
  className = '',
}) => {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EFECE6] via-[#E8E2D5] to-[#DED8CE] p-6 text-center text-[#52525B] ${className}`}
        role="img"
        aria-label={alt}
      >
        <BookOpen className="mb-2 h-7 w-7 text-[#1E3A5F]/70" aria-hidden="true" />
        <p className="font-display text-sm font-semibold text-[#18181B]">{fallbackTitle}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
