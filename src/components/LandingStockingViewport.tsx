import React, { useEffect, useRef, useState } from 'react';
import { Snowflake, ZoomIn, ZoomOut } from 'lucide-react';
import { KnitStyle } from '../types';
import { KNIT_STYLES, KNIT_SWATCHES } from '../data/defaultData';
import {
  createLandingStockingScene,
  LandingStockingSceneController,
  StockingCameraFocus,
} from '../three/landingStockingScene';

interface LandingStockingViewportProps {
  stockingHint?: string;
  swirlSnowLabel?: string;
  tryNamePlaceholder?: string;
  zoomTagLabel?: string;
  zoomFullLabel?: string;
}

export const LandingStockingViewport: React.FC<LandingStockingViewportProps> = ({
  stockingHint = 'Move or click to swirl snow',
  swirlSnowLabel = 'Swirl Snow',
  tryNamePlaceholder = 'Try your name on the tag...',
  zoomTagLabel = 'Zoom Tag',
  zoomFullLabel = 'Full View',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<LandingStockingSceneController | null>(null);

  const [knitStyle, setKnitStyle] = useState<KnitStyle>('fair-isle');
  const [swatchIdx, setSwatchIdx] = useState(0);
  const [sampleName, setSampleName] = useState('');
  const [sampleMonogram, setSampleMonogram] = useState('');
  const [cameraFocus, setCameraFocus] = useState<StockingCameraFocus>('full');
  const [contextLost, setContextLost] = useState(false);

  const activeSwatch = KNIT_SWATCHES[swatchIdx];
  const resolvedName = sampleName.trim() || 'Holiday';
  const resolvedMonogram =
    (sampleMonogram.trim() || sampleName.trim().slice(0, 1) || 'S')
      .toUpperCase()
      .slice(0, 2);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const controller = createLandingStockingScene(
      el,
      {
        knitStyle,
        primaryColor: activeSwatch.primary,
        accentColor: activeSwatch.accent,
        monogram: resolvedMonogram,
        label: resolvedName,
      },
      undefined,
      (lost) => setContextLost(lost),
      'full'
    );
    controllerRef.current = controller;

    return () => {
      controller.dispose();
      controllerRef.current = null;
    };
    // Mount once; updates flow through effects and handlers below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync camera zoom level cleanly whenever cameraFocus changes
  useEffect(() => {
    controllerRef.current?.setCameraFocus(cameraFocus);
  }, [cameraFocus]);

  // Debounced live update of 3D tag text as user types without spamming snow bursts
  const isFirstRenderRef = useRef(true);
  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      const sw = KNIT_SWATCHES[swatchIdx];
      controllerRef.current?.updateStyle(
        knitStyle,
        sw.primary,
        sw.accent,
        resolvedMonogram,
        resolvedName,
        false
      );
    }, 120);
    return () => window.clearTimeout(timer);
    // Only re-run when text changes; knit/swatch buttons call applyStyle immediately with swirl
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolvedName, resolvedMonogram]);

  const applyStyle = (nextKnit: KnitStyle, nextSwatchIdx: number) => {
    setKnitStyle(nextKnit);
    setSwatchIdx(nextSwatchIdx);
    const sw = KNIT_SWATCHES[nextSwatchIdx];
    controllerRef.current?.updateStyle(
      nextKnit,
      sw.primary,
      sw.accent,
      resolvedMonogram,
      resolvedName,
      true
    );
  };

  const handleToggleZoom = () => {
    setCameraFocus((prev) => (prev === 'tag' ? 'full' : 'tag'));
  };

  return (
    <div className="relative w-full h-[465px] sm:h-[505px] rounded-2xl overflow-hidden border border-[#324639] bg-[#16221b] shadow-2xl select-none">
      {/* Dedicated WebGL Mount Container */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {contextLost && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#16221b] text-[#faf5eb] p-6 text-center">
          <p className="text-sm text-[#d4cec0]">
            3D Stocking Preview paused while WebGL resets.
          </p>
        </div>
      )}

      {/* Minimal Top-Left Interactive Hint */}
      <div className="pointer-events-none absolute top-3.5 left-3.5 z-10 rounded-xl border border-[#4c6455]/80 bg-[#131a15]/55 px-3 py-1.5 text-xs text-[#e9d8a6]">
        {stockingHint}
      </div>

      {/* Top-Right Camera Zoom Toggle + Snow Gust Trigger */}
      <div className="absolute top-3.5 right-3.5 z-10 flex items-center gap-2">
        <button
          type="button"
          onClick={handleToggleZoom}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#4c6455]/80 bg-[#131a15]/55 hover:bg-[#131a15]/75 text-xs font-medium text-[#faf5eb] hover:text-[#e9d8a6] transition-colors cursor-pointer"
        >
          {cameraFocus === 'tag' ? (
            <>
              <ZoomOut className="w-3.5 h-3.5" />
              <span>{zoomFullLabel}</span>
            </>
          ) : (
            <>
              <ZoomIn className="w-3.5 h-3.5" />
              <span>{zoomTagLabel}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => controllerRef.current?.triggerSnowSwirl()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#4c6455]/80 bg-[#131a15]/55 hover:bg-[#131a15]/75 text-xs font-medium text-[#faf5eb] hover:text-[#e9d8a6] transition-colors cursor-pointer"
        >
          <Snowflake className="w-3.5 h-3.5" />
          <span>{swirlSnowLabel}</span>
        </button>
      </div>

      {/* Bottom Interactive Experience Controls: Transparent Container, Translucent Inputs & Buttons */}
      <div className="absolute bottom-3.5 left-3.5 right-3.5 z-10 px-1 py-1 space-y-2.5 bg-transparent">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={sampleName}
            aria-label="Try a name on the 3D stocking tag"
            placeholder={tryNamePlaceholder}
            maxLength={18}
            onFocus={() => setCameraFocus('tag')}
            onChange={(e) => {
              const val = e.target.value;
              setSampleName(val);
              if (cameraFocus !== 'tag') {
                setCameraFocus('tag');
              }
            }}
            className="flex-1 min-w-0 px-3 py-1.5 rounded-lg bg-[#131a15]/55 focus:bg-[#131a15]/70 border border-[#4c6455]/80 text-xs text-[#faf5eb] placeholder:text-[#c7d4cb] focus:outline-none focus:border-[#e9d8a6] transition-colors"
          />
          <input
            type="text"
            value={sampleMonogram}
            aria-label="Monogram letters"
            placeholder={resolvedMonogram}
            maxLength={2}
            onFocus={() => setCameraFocus('tag')}
            onChange={(e) => {
              setSampleMonogram(e.target.value.toUpperCase().slice(0, 2));
              if (cameraFocus !== 'tag') {
                setCameraFocus('tag');
              }
            }}
            className="w-14 shrink-0 px-2 py-1.5 rounded-lg bg-[#131a15]/55 focus:bg-[#131a15]/70 border border-[#4c6455]/80 text-xs font-mono-tabular uppercase text-center text-[#e9d8a6] placeholder:text-[#c7d4cb] focus:outline-none focus:border-[#e9d8a6] transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-1 flex-wrap">
            {KNIT_STYLES.map((st) => (
              <button
                key={st.value}
                type="button"
                onClick={() => applyStyle(st.value, swatchIdx)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  knitStyle === st.value
                    ? 'bg-[#e9d8a6]/85 border-[#e9d8a6] text-[#16241c]'
                    : 'bg-[#131a15]/55 border-[#4c6455]/80 text-[#ebe6da] hover:bg-[#131a15]/75 hover:border-[#e9d8a6]'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {KNIT_SWATCHES.map((sw, idx) => (
              <button
                key={sw.label}
                type="button"
                title={sw.label}
                onClick={() => applyStyle(knitStyle, idx)}
                className={`w-6 h-6 rounded-md border-2 transition-all cursor-pointer ${
                  swatchIdx === idx
                    ? 'border-[#e9d8a6] scale-110 opacity-95'
                    : 'border-white/30 opacity-80 hover:opacity-100 hover:scale-105'
                }`}
                style={{
                  background: `linear-gradient(135deg, ${sw.primary} 60%, ${sw.accent} 60%)`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
