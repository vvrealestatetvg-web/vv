import React from 'react';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ variant = 'dark', compact = false }) => {
  const isLightText = variant === 'light';

  return (
    <div className="inline-flex items-center gap-2 sm:gap-3 select-none min-w-0">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="w-8 h-8 sm:w-10 sm:h-10 shrink-0"
      >
        <rect
          width="64"
          height="64"
          rx="16"
          fill={isLightText ? '#303030' : '#202020'}
          stroke={isLightText ? 'rgba(255,255,255,0.14)' : 'none'}
        />
        <path
          d="M14 20L24 44L32 24"
          stroke="#FFFFFF"
          strokeWidth="4.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M29 20L39 44L50 19"
          stroke="#D4F542"
          strokeWidth="4.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="44" y="40" width="6" height="6" rx="1.5" fill="#D4F542" />
      </svg>

      {!compact && (
        <div className="leading-tight min-w-0">
          <span
            className={`block font-heading text-sm sm:text-lg font-bold tracking-tight truncate ${
              isLightText ? 'text-white' : 'text-charcoal'
            }`}
          >
            V.V Real Estate
          </span>
          <span
            className={`hidden sm:block text-[11px] font-medium tracking-wide uppercase truncate ${
              isLightText ? 'text-white/65' : 'text-mutedtext'
            }`}
          >
            Est. 2011 • Thiruvalangadu
          </span>
        </div>
      )}
    </div>
  );
};
