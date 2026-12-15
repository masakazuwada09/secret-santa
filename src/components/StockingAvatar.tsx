import React from 'react';
import { KnitStyle } from '../types';

interface StockingAvatarProps {
  primaryColor: string;
  accentColor: string;
  cuffColor: string;
  knitStyle: KnitStyle;
  monogram: string;
  size?: number;
}

export const StockingAvatar: React.FC<StockingAvatarProps> = ({
  primaryColor,
  accentColor,
  cuffColor,
  knitStyle,
  monogram,
  size = 42,
}) => {
  const patternId = `knit-${primaryColor.replace('#', '')}-${knitStyle}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <pattern id={patternId} width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="8" height="8" fill={primaryColor} />
          {knitStyle === 'fair-isle' && (
            <path d="M0 4 L4 0 L8 4 L4 8 Z" fill={accentColor} fillOpacity="0.45" />
          )}
          {knitStyle === 'stripe' && (
            <rect y="4" width="8" height="2.5" fill={accentColor} fillOpacity="0.7" />
          )}
          {knitStyle === 'cable' && (
            <path d="M2 0 C4 4, 4 4, 2 8 M6 0 C4 4, 4 4, 6 8" stroke={accentColor} strokeWidth="1" strokeOpacity="0.4" />
          )}
          {knitStyle === 'ribbed' && (
            <line x1="3" y1="0" x2="3" y2="8" stroke={accentColor} strokeWidth="1" strokeOpacity="0.3" />
          )}
        </pattern>
      </defs>

      {/* Hanging loop */}
      <path
        d="M15 8 C13 3, 19 2, 20 7"
        stroke={accentColor}
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Stocking body & foot */}
      <path
        d="M15 12 H31 V26 C31 30, 36 31, 38 35 C40 39, 36 44, 30 44 H21 C16 44, 14 40, 14 34 Z"
        fill={`url(#${patternId})`}
        stroke="#16241c"
        strokeOpacity="0.2"
        strokeWidth="1"
      />

      {/* Heel accent */}
      <path d="M14 29 C18 29, 20 33, 17 37 C14 36, 14 32, 14 29 Z" fill={accentColor} />

      {/* Toe accent */}
      <path d="M33 32 C37 33, 40 37, 36 42 C33 43, 31 39, 33 32 Z" fill={accentColor} />

      {/* Plush sherpa cuff */}
      <rect
        x="13"
        y="7"
        width="20"
        height="7.5"
        rx="3"
        fill={cuffColor}
        stroke="#16241c"
        strokeOpacity="0.18"
        strokeWidth="1"
      />

      {/* Monogram tag */}
      <text
        x="23"
        y="24"
        textAnchor="middle"
        fill="#faf5eb"
        fontSize="9"
        fontWeight="700"
        fontFamily="Georgia, serif"
      >
        {monogram}
      </text>
    </svg>
  );
};
