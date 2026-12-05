import React, { useState } from 'react';

interface AvatarProps {
  src?: string;
  alt: string;
  initials: string;
  tintClass?: string;
  sizeClass?: string;
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  alt,
  initials,
  tintClass = 'bg-[#f2521b]/15 text-[#b8380b]',
  sizeClass = 'w-9 h-9 text-xs',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (!src || imgFailed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`inline-flex items-center justify-center rounded-full font-semibold tracking-tight shrink-0 select-none ring-1 ring-white/80 ${tintClass} ${sizeClass} ${className}`}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`rounded-full object-cover shrink-0 ring-1 ring-white/85 shadow-sm ${sizeClass} ${className}`}
    />
  );
};
