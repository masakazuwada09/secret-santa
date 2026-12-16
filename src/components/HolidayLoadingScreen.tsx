import React, { useRef } from 'react';
import { InteractiveSnowCanvas } from './InteractiveSnowCanvas';

interface HolidayLoadingScreenProps {
  message?: string;
  submessage?: string;
}

export const HolidayLoadingScreen: React.FC<HolidayLoadingScreenProps> = ({
  message = 'Warming up your holiday mantel...',
  submessage = 'Hanging your custom 3D knit stocking',
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);

  return (
    <div
      ref={hostRef}
      className="min-h-screen w-full bg-[#131a15] text-[#faf5eb] relative overflow-hidden flex flex-col items-center justify-center p-6 text-center select-none"
    >
      {/* Full-viewport falling snow backdrop */}
      <InteractiveSnowCanvas containerRef={hostRef} />

      {/* Warm evergreen hearth radial ambient layer */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at center, rgba(27, 67, 50, 0.45) 0%, rgba(19, 26, 21, 0.92) 72%)',
        }}
        aria-hidden="true"
      />

      {/* Centered Logo & Loading Copy */}
      <div className="relative z-10 max-w-sm w-full flex flex-col items-center space-y-5">
        <div className="relative flex items-center justify-center">
          <div
            className="absolute inset-0 rounded-full blur-2xl opacity-45"
            style={{ backgroundColor: '#9b2226' }}
            aria-hidden="true"
          />
          <img
            src="/assets/santa-logo.png"
            alt="Secret Santa logo"
            className="relative w-28 h-28 sm:w-32 sm:h-32 object-contain drop-shadow-2xl animate-pulse"
          />
        </div>

        <div className="space-y-1.5">
          <h1 className="font-christmas text-4xl sm:text-5xl font-bold tracking-wide text-[#faf5eb]">
            Secret Santa
          </h1>
          <p className="text-sm font-medium text-[#e9d8a6]">{message}</p>
          <p className="text-xs text-[#9eb0a3]">{submessage}</p>
        </div>

        {/* Clean warm progress indicator */}
        <div className="w-48 h-1.5 rounded-full bg-[#243429] overflow-hidden border border-[#344a3b]">
          <div
            className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#9b2226] via-[#e9d8a6] to-[#9b2226] animate-pulse"
            style={{
              animationDuration: '1.2s',
              marginLeft: '25%',
            }}
          />
        </div>
      </div>
    </div>
  );
};
