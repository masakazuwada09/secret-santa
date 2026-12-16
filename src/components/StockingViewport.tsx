import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Eye,
  Palette,
  Sliders,
  Sparkles,
  ZoomIn,
} from 'lucide-react';
import {
  CameraPreset,
  KnitStyle,
  Participant,
  StockingIdea,
} from '../types';
import { KNIT_STYLES, KNIT_SWATCHES } from '../data/defaultData';
import { createMantelScene, MantelSceneController } from '../three/mantelScene';

interface StockingViewportProps {
  participants: Participant[];
  ideas: StockingIdea[];
  selectedId: string;
  focusTrigger: number;
  desktopDrawerOpen: boolean;
  onOpenBoard: (tab?: 'all' | 'stocking' | 'vibes' | 'ai' | 'wishlist') => void;
  onSelectParticipant: (id: string) => void;
  onUpdateKnitStyle: (participantId: string, knitStyle: KnitStyle) => void;
  onUpdateColors: (participantId: string, primaryColor: string, accentColor: string) => void;
}

export const StockingViewport: React.FC<StockingViewportProps> = ({
  participants,
  ideas,
  selectedId,
  focusTrigger,
  desktopDrawerOpen,
  onOpenBoard,
  onSelectParticipant,
  onUpdateKnitStyle,
  onUpdateColors,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<MantelSceneController | null>(null);
  const onSelectRef = useRef(onSelectParticipant);
  onSelectRef.current = onSelectParticipant;

  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('mantel');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [showStyleControls, setShowStyleControls] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const prevSelectedRef = useRef(selectedId);

  const selectedParticipant =
    participants.find((p) => p.id === selectedId) || participants[0] || null;

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const controller = createMantelScene(
      el,
      participants,
      ideas,
      selectedId,
      (id) => {
        setCameraPreset('focus');
        onSelectRef.current(id);
      },
      (lost) => setContextLost(lost)
    );
    controllerRef.current = controller;

    return () => {
      controller.dispose();
      controllerRef.current = null;
    };
    // Mount scene once; incremental updates flow through controller.updateData
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (prevSelectedRef.current !== selectedId) {
      prevSelectedRef.current = selectedId;
      if (selectedId) {
        setCameraPreset((prev) => (prev === 'mantel' ? 'focus' : prev));
      }
    }
    controllerRef.current?.updateData(participants, ideas, selectedId);
  }, [participants, ideas, selectedId]);

  useEffect(() => {
    const syncCameraShift = () => {
      const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 768;
      controllerRef.current?.setRightPanelOpen(isDesktop && desktopDrawerOpen);
    };
    syncCameraShift();
    window.addEventListener('resize', syncCameraShift);
    return () => window.removeEventListener('resize', syncCameraShift);
  }, [desktopDrawerOpen]);

  useEffect(() => {
    if (focusTrigger === 0 || !selectedParticipant) return;
    setCameraPreset('focus');
    controllerRef.current?.setCameraPreset('focus');
  }, [focusTrigger, selectedParticipant]);

  const handlePreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    controllerRef.current?.setCameraPreset(preset);
  };

  return (
    <section
      aria-label="3D Holiday Stocking Mantel"
      className="relative w-full h-full bg-[#131a15] overflow-hidden select-none"
    >
      {/* Dedicated WebGL Mount Container */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Graceful Fallback if WebGL context is lost */}
      {contextLost && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#131a15] text-[#f6f1e7] p-6">
          <div className="max-w-md text-center space-y-2 border border-[#3a4a3f] bg-[#1c2820] rounded-xl p-6">
            <h2 className="text-xl font-display">3D Viewport Paused</h2>
            <p className="text-sm text-[#d4cec0]">
              WebGL context was temporarily suspended by the browser. Use the Stocking Mantel bar above or open the Micro-Gifting Board.
            </p>
          </div>
        </div>
      )}

      {/* MOBILE VIEW: Transparent container with light icon-only floating view buttons on the left */}
      {selectedParticipant && (
        <div className="flex md:hidden items-start gap-2 absolute left-3 top-[82px] z-10">
          <div className="flex flex-col gap-1.5 bg-transparent">
            {(
              [
                { id: 'mantel', label: 'All Mantel', icon: Eye },
                { id: 'focus', label: `Focus ${selectedParticipant.name}`, icon: Camera },
                { id: 'detail', label: 'Knit Detail', icon: ZoomIn },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = cameraPreset === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handlePreset(item.id)}
                  aria-label={item.label}
                  title={item.label}
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors cursor-pointer shadow-md backdrop-blur-sm ${
                    active
                      ? 'bg-[#9b2226] text-[#faf5eb] border-[#9b2226]'
                      : 'bg-[#faf6ed]/85 text-[#16241c] border-[#e2d7c4] hover:bg-[#faf6ed]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setShowStyleControls((v) => !v)}
              aria-label="Customize Knit"
              title="Customize Knit"
              className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors cursor-pointer shadow-md backdrop-blur-sm ${
                showStyleControls
                  ? 'bg-[#e9d8a6] text-[#16241c] border-[#d4af37]'
                  : 'bg-[#faf6ed]/85 text-[#16241c] border-[#e2d7c4] hover:bg-[#faf6ed]'
              }`}
            >
              <Palette className="w-4 h-4" />
            </button>
          </div>

          {showStyleControls && (
            <div className="w-[215px] rounded-xl border border-[#e2d7c4] bg-[#faf6ed]/92 backdrop-blur-md p-3 shadow-xl text-[#16241c] space-y-2.5">
              <div>
                <p className="text-[11px] font-medium text-[#57635a] mb-1.5">Pattern</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {KNIT_STYLES.map((st) => (
                    <button
                      key={st.value}
                      type="button"
                      onClick={() => onUpdateKnitStyle(selectedParticipant.id, st.value)}
                      className={`px-2 py-1.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        selectedParticipant.knitStyle === st.value
                          ? 'bg-[#1b4332] text-[#faf5eb]'
                          : 'bg-[#efe7d6] text-[#16241c] hover:bg-[#e5dac6]'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-medium text-[#57635a] mb-1.5">Yarn</p>
                <div className="flex flex-wrap gap-1.5">
                  {KNIT_SWATCHES.map((sw) => {
                    const active = selectedParticipant.primaryColor === sw.primary;
                    return (
                      <button
                        key={sw.label}
                        type="button"
                        title={sw.label}
                        aria-label={sw.label}
                        onClick={() =>
                          onUpdateColors(selectedParticipant.id, sw.primary, sw.accent)
                        }
                        className={`w-6 h-6 rounded-md border-2 transition-transform cursor-pointer ${
                          active ? 'border-[#1b4332] scale-110' : 'border-black/15 hover:scale-105'
                        }`}
                        style={{
                          background: `linear-gradient(135deg, ${sw.primary} 60%, ${sw.accent} 60%)`,
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* DESKTOP VIEW: Transparent dock wrapper, light button backgrounds */}
      {selectedParticipant && (
        <div
          className={`hidden md:block absolute bottom-4 z-10 transition-all duration-200 bg-transparent ${
            desktopDrawerOpen
              ? 'left-4 right-[min(548px,calc(46vw+24px))]'
              : 'left-1/2 -translate-x-1/2 w-[min(860px,94vw)]'
          } ${dockCollapsed ? 'translate-y-[calc(100%-36px)] opacity-90' : 'translate-y-0'}`}
        >
          {/* Collapse Toggle Handle */}
          <div className="flex justify-center mb-2">
            <button
              type="button"
              onClick={() => setDockCollapsed((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-[#e2d7c4] bg-[#faf6ed]/85 backdrop-blur-sm text-xs font-medium text-[#16241c] hover:bg-[#faf6ed] transition-colors cursor-pointer whitespace-nowrap shadow-sm"
            >
              {dockCollapsed ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  <span>Show 3D Controls</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  <span>Hide 3D Controls</span>
                </>
              )}
            </button>
          </div>

          {/* Transparent Main Dock Wrapper — only buttons have light backgrounds */}
          <div className="bg-transparent">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {/* Camera Presets */}
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {(
                  [
                    { id: 'mantel', label: 'All Mantel', icon: Eye },
                    { id: 'focus', label: `Focus ${selectedParticipant.name}`, icon: Camera },
                    { id: 'detail', label: 'Knit Detail', icon: Sliders },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = cameraPreset === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handlePreset(item.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-sm backdrop-blur-sm ${
                        active
                          ? 'bg-[#9b2226] text-[#faf5eb] border-[#9b2226]'
                          : 'bg-[#faf6ed]/85 text-[#16241c] border-[#e2d7c4] hover:bg-[#faf6ed]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Knit Customizer & Open Board Action */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowStyleControls((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-sm backdrop-blur-sm ${
                    showStyleControls
                      ? 'bg-[#e9d8a6] text-[#16241c] border-[#d4af37]'
                      : 'bg-[#faf6ed]/85 text-[#16241c] border-[#e2d7c4] hover:bg-[#faf6ed]'
                  }`}
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Knit</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenBoard('all')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-[#e2d7c4] text-xs font-semibold bg-[#faf6ed]/92 backdrop-blur-sm text-[#16241c] hover:bg-[#faf6ed] transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-sm"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#9b2226]" />
                  <span>Vibes, AI &amp; Wishes</span>
                </button>
              </div>
            </div>

            {/* Inline Expandable Knit & Color Strip */}
            {showStyleControls && (
              <div className="mt-2 rounded-xl border border-[#e2d7c4] bg-[#faf6ed]/90 backdrop-blur-md p-2.5 shadow-lg flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 overflow-x-auto">
                  <span className="text-xs font-medium text-[#57635a] mr-1">Pattern</span>
                  {KNIT_STYLES.map((st) => (
                    <button
                      key={st.value}
                      type="button"
                      onClick={() => onUpdateKnitStyle(selectedParticipant.id, st.value)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        selectedParticipant.knitStyle === st.value
                          ? 'bg-[#1b4332] text-[#faf5eb]'
                          : 'bg-[#efe7d6] text-[#16241c] hover:bg-[#e5dac6]'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-[#57635a]">Yarn</span>
                  {KNIT_SWATCHES.map((sw) => {
                    const active = selectedParticipant.primaryColor === sw.primary;
                    return (
                      <button
                        key={sw.label}
                        type="button"
                        title={sw.label}
                        onClick={() =>
                          onUpdateColors(selectedParticipant.id, sw.primary, sw.accent)
                        }
                        className={`w-6 h-6 rounded-md border-2 transition-transform cursor-pointer ${
                          active ? 'border-[#1b4332] scale-110' : 'border-black/15 hover:scale-105'
                        }`}
                        style={{
                          background: `linear-gradient(135deg, ${sw.primary} 60%, ${sw.accent} 60%)`,
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

