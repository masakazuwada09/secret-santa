import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Lock,
  PanelRightClose,
  PanelRightOpen,
  Plus,
  ShieldCheck,
  Sliders,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {
  BUDGET_PRESETS,
  BudgetCap,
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
  spoilerShield: boolean;
  activeTagFilter: string | null;
  onToggleSpoilerShield: () => void;
  onClearTagFilter: () => void;
  onToggleClaim: (ideaId: string) => void;
  onDeleteIdea: (ideaId: string) => void;
  onOpenAddSecretModal: () => void;
  onOpenAddPersonModal: () => void;
  onOpenEditStockingModal: (participant: Participant) => void;
  onUpdateBudgetCap: (participantId: string, cap: BudgetCap) => void;
  onSelectParticipant: (id: string) => void;
  onUpdateKnitStyle: (participantId: string, knitStyle: KnitStyle) => void;
  onUpdateColors: (participantId: string, primaryColor: string, accentColor: string) => void;
  onJumpToWorkspace: () => void;
}

export const StockingViewport: React.FC<StockingViewportProps> = ({
  participants,
  ideas,
  selectedId,
  focusTrigger,
  spoilerShield,
  activeTagFilter,
  onToggleSpoilerShield,
  onClearTagFilter,
  onToggleClaim,
  onDeleteIdea,
  onOpenAddSecretModal,
  onOpenAddPersonModal,
  onOpenEditStockingModal,
  onUpdateBudgetCap,
  onSelectParticipant,
  onUpdateKnitStyle,
  onUpdateColors,
  onJumpToWorkspace,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<MantelSceneController | null>(null);
  const onSelectRef = useRef(onSelectParticipant);
  onSelectRef.current = onSelectParticipant;

  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('mantel');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [showStyleControls, setShowStyleControls] = useState(false);
  const [rightListOpen, setRightListOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [contextLost, setContextLost] = useState(false);
  const prevSelectedRef = useRef(selectedId);

  const selectedParticipant =
    participants.find((p) => p.id === selectedId) || participants[0] || null;

  const [customCapDraft, setCustomCapDraft] = useState<string>(
    selectedParticipant ? String(selectedParticipant.budgetCap) : '15'
  );

  useEffect(() => {
    if (selectedParticipant) {
      setCustomCapDraft(String(selectedParticipant.budgetCap));
    }
  }, [selectedParticipant?.id, selectedParticipant?.budgetCap]);

  const commitCustomCap = () => {
    if (!selectedParticipant) return;
    const parsed = Number(customCapDraft);
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 500) {
      setCustomCapDraft(String(selectedParticipant.budgetCap));
      return;
    }
    const rounded = Math.round(parsed * 100) / 100;
    if (rounded !== selectedParticipant.budgetCap) {
      onUpdateBudgetCap(selectedParticipant.id, rounded);
    }
  };

  const effectiveShield = selectedParticipant
    ? selectedParticipant.isYou || spoilerShield
    : false;

  const visibleIdeas = selectedParticipant
    ? ideas.filter((idea) => {
        if (idea.recipientId !== selectedParticipant.id) return false;
        if (effectiveShield && idea.isSecretIdea) return false;
        if (
          activeTagFilter &&
          !idea.vibeTag.toLowerCase().includes(activeTagFilter.toLowerCase()) &&
          !idea.category.toLowerCase().includes(activeTagFilter.toLowerCase())
        ) {
          return false;
        }
        return true;
      })
    : [];

  const hiddenSecretCount =
    selectedParticipant && effectiveShield
      ? ideas.filter(
          (i) => i.recipientId === selectedParticipant.id && i.isSecretIdea
        ).length
      : 0;

  const claimedCount = effectiveShield
    ? 0
    : visibleIdeas.filter((i) => i.claimedBy !== null).length;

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
    if (focusTrigger === 0 || !selectedParticipant) return;
    setCameraPreset('focus');
    controllerRef.current?.setCameraPreset('focus');
  }, [focusTrigger, selectedParticipant]);

  const handlePreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    controllerRef.current?.setCameraPreset(preset);
  };

  const handleToggleRightList = () => {
    const next = !rightListOpen;
    setRightListOpen(next);
    controllerRef.current?.setRightPanelOpen(next);
  };

  return (
    <section
      aria-label="3D Holiday Stocking Mantel"
      className="relative w-full h-[calc(100vh-124px)] min-h-[540px] max-h-[820px] bg-[#131a15] overflow-hidden select-none"
    >
      {/* Dedicated WebGL Mount Container */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Graceful Fallback if WebGL context is lost */}
      {contextLost && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#131a15] text-[#f6f1e7] p-6">
          <div className="max-w-md text-center space-y-2 border border-[#3a4a3f] bg-[#1c2820] rounded-xl p-6">
            <h2 className="text-xl font-display">3D Viewport Paused</h2>
            <p className="text-sm text-[#d4cec0]">
              WebGL context was temporarily suspended by the browser. Use the Stocking Mantel bar above or scroll down to organize gifts.
            </p>
          </div>
        </div>
      )}

      {/* Minimal Top-Left Focus Readout */}
      <div className="pointer-events-none absolute top-4 left-4 z-10 flex flex-wrap items-center gap-2.5">
        <div
          className="pointer-events-auto rounded-xl border border-[#394a3e] px-3.5 py-2 text-[#f6f1e7]"
          style={{ backgroundColor: 'rgba(19, 26, 21, 0.92)' }}
        >
          {selectedParticipant ? (
            <>
              <div className="flex items-center gap-2 text-xs text-[#cbb88b]">
                <span
                  className="inline-block w-2.5 h-2.5 rounded-sm border border-white/30"
                  style={{ backgroundColor: selectedParticipant.primaryColor }}
                />
                <span>Selected Stocking</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  ${selectedParticipant.budgetCap} cap
                </span>
              </div>
              <p className="text-sm font-semibold text-[#faf5eb] mt-0.5">
                {selectedParticipant.name} — Click any stocking to focus &amp; glow
              </p>
            </>
          ) : (
            <p className="text-sm font-semibold text-[#faf5eb]">
              Empty Mantel — Add a stocking to begin
            </p>
          )}
        </div>

        {selectedParticipant && !rightListOpen && (
          <button
            type="button"
            onClick={handleToggleRightList}
            className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#394a3e] text-xs font-semibold text-[#faf5eb] hover:text-[#e9d8a6] transition-colors cursor-pointer whitespace-nowrap"
            style={{ backgroundColor: 'rgba(19, 26, 21, 0.94)' }}
          >
            <PanelRightOpen className="w-4 h-4" />
            <span>Show Stocking List</span>
          </button>
        )}
      </div>

      {/* Right-Side Stocking List & Target Budget Panel Inside 3D Viewport */}
      {rightListOpen && (
        <aside
          aria-label="Stocking List Details"
          className="flex flex-col absolute top-4 right-4 bottom-4 z-20 w-[min(350px,calc(100vw-32px))] lg:w-[400px] rounded-2xl border border-[#d6c8b0] text-[#16241c] shadow-2xl overflow-hidden select-text"
          style={{ backgroundColor: 'rgba(250, 246, 237, 0.96)' }}
        >
          {!selectedParticipant ? (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
              <h2 className="text-2xl font-display text-[#16241c]">
                Hang Your First Stocking
              </h2>
              <p className="text-sm text-[#57635a] leading-relaxed">
                Add family members, friends, or Secret Santa recipients to start matching micro-gifts.
              </p>
              <button
                type="button"
                onClick={onOpenAddPersonModal}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#9b2226] text-[#faf5eb] hover:bg-[#7f1d1d] transition-colors cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>Add Person</span>
              </button>
            </div>
          ) : (
            <>
              {/* Panel Header */}
              <div className="px-4 py-3.5 border-b border-[#e5dac6] bg-[#f4ede0]">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-display font-semibold text-[#16241c] truncate">
                        {selectedParticipant.name}&apos;s Stocking List
                      </h2>
                      {effectiveShield && (
                        <ShieldCheck
                          className="w-4 h-4 text-[#1b4332] shrink-0"
                          aria-label="Spoiler Shield Active"
                        />
                      )}
                    </div>
                    <p className="text-xs text-[#57635a] mt-0.5">
                      Target budget per stuffer: under{' '}
                      <span className="font-mono-tabular font-semibold text-[#7f1d1d]">
                        ${selectedParticipant.budgetCap}
                      </span>
                      {!effectiveShield && (
                        <>
                          {' · '}
                          <span className="font-mono-tabular">
                            {claimedCount}/{visibleIdeas.length} claimed
                          </span>
                        </>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenEditStockingModal(selectedParticipant)}
                      title="Edit recipient stocking"
                      className="p-1.5 rounded-lg text-[#5d6960] hover:text-[#16241c] hover:bg-[#e7decb] transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleToggleRightList}
                      title="Hide Stocking List"
                      className="p-1.5 rounded-lg text-[#5d6960] hover:text-[#16241c] hover:bg-[#e7decb] transition-colors cursor-pointer"
                    >
                      <PanelRightClose className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Budget Cap + Spoiler Shield + Add Secret Idea Controls */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-[#e8decb] border border-[#d7cab2]">
                    {BUDGET_PRESETS.map((cap) => (
                      <button
                        key={cap}
                        type="button"
                        onClick={() => onUpdateBudgetCap(selectedParticipant.id, cap)}
                        className={`px-2 py-1 rounded-md text-[11px] font-mono-tabular font-semibold transition-colors cursor-pointer ${
                          selectedParticipant.budgetCap === cap
                            ? 'bg-[#1b4332] text-[#faf5eb]'
                            : 'text-[#4c584f] hover:text-[#16241c]'
                        }`}
                      >
                        ${cap}
                      </button>
                    ))}
                    <div className="relative flex items-center pl-1 border-l border-[#cfc2ab] ml-0.5">
                      <span className="text-[10px] font-mono-tabular font-semibold text-[#5d6960]">
                        $
                      </span>
                      <input
                        type="number"
                        min={1}
                        max={500}
                        step="1"
                        inputMode="decimal"
                        aria-label="Custom stuffer budget cap"
                        value={customCapDraft}
                        onChange={(e) => setCustomCapDraft(e.target.value)}
                        onBlur={commitCustomCap}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.currentTarget.blur();
                          }
                        }}
                        className="w-11 px-1 py-0.5 bg-transparent text-[11px] font-mono-tabular font-semibold text-[#16241c] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={onToggleSpoilerShield}
                      disabled={selectedParticipant.isYou}
                      title="Toggle Recipient View / Spoiler Shield"
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors whitespace-nowrap ${
                        effectiveShield
                          ? 'bg-[#1b4332] text-[#faf5eb] border-[#1b4332]'
                          : 'bg-[#faf6ed] text-[#16241c] border-[#cfc2ab] hover:bg-[#ebe2cf]'
                      } ${selectedParticipant.isYou ? 'cursor-default' : 'cursor-pointer'}`}
                    >
                      {effectiveShield ? (
                        <EyeOff className="w-3 h-3" />
                      ) : (
                        <Eye className="w-3 h-3" />
                      )}
                      <span>{selectedParticipant.isYou ? 'Auto-Shield' : 'Shield'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={onOpenAddSecretModal}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#9b2226] text-[#faf5eb] hover:bg-[#7f1d1d] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Secret Idea</span>
                    </button>
                  </div>
                </div>

                {/* Recipient Vibe & Hobbies Summary */}
                <div className="mt-2.5 pt-2 border-t border-[#e5dac6] text-[11px] text-[#526056]">
                  <p className="truncate font-medium text-[#2c382f]">
                    {selectedParticipant.ageOrVibe}
                  </p>
                  <p className="truncate mt-0.5">
                    Hobbies:{' '}
                    {selectedParticipant.hobbies.length > 0
                      ? selectedParticipant.hobbies.join(' · ')
                      : 'None listed yet'}
                  </p>
                </div>
              </div>

              {/* Active Tag Filter Banner */}
              {activeTagFilter && (
                <div className="px-4 py-2 bg-[#f2e8d4] border-b border-[#e2d4ba] flex items-center justify-between text-xs text-[#7f1d1d]">
                  <span className="truncate">Filtered: {activeTagFilter}</span>
                  <button
                    type="button"
                    onClick={onClearTagFilter}
                    className="underline font-semibold ml-2 shrink-0 cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              )}

              {/* Scrollable Stocking Items List */}
              <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5">
                {effectiveShield && hiddenSecretCount > 0 && (
                  <div className="px-3 py-2 rounded-lg bg-[#edf3ee] border border-[#c6d6c9] flex items-center gap-2 text-xs text-[#1b4332]">
                    <EyeOff className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {hiddenSecretCount} secret elf{' '}
                      {hiddenSecretCount === 1 ? 'idea' : 'ideas'} &amp; claims masked
                    </span>
                  </div>
                )}

                {visibleIdeas.length === 0 ? (
                  <div className="py-8 px-4 text-center rounded-xl border border-dashed border-[#d4c7b0] bg-[#f5efe2]">
                    <p className="text-sm font-medium text-[#16241c]">
                      No ideas in this stocking yet.
                    </p>
                    <p className="text-xs text-[#5c685f] mt-1">
                      Add a Secret Idea above or scroll down for AI matches.
                    </p>
                  </div>
                ) : (
                  visibleIdeas.map((idea) => {
                    const isClaimedByYou = idea.claimedBy === 'You';
                    const isClaimedByOther = idea.claimedBy === 'Another Elf';
                    const overCap = idea.estimatedPrice > selectedParticipant.budgetCap;
                    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(
                      idea.searchQuery || idea.title
                    )}`;

                    return (
                      <div
                        key={idea.id}
                        className="p-3 rounded-xl bg-[#f5efe2] border border-[#e2d7c4]"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-[#16241c] leading-snug">
                            {idea.title}
                          </h3>
                          <span
                            className={`text-xs font-mono-tabular font-semibold shrink-0 ${
                              overCap ? 'text-[#b45309]' : 'text-[#1b4332]'
                            }`}
                          >
                            ${idea.estimatedPrice.toFixed(2)}
                          </span>
                        </div>

                        <p className="mt-1 text-[11px] text-[#5d6960]">
                          {idea.category}
                          {idea.vibeTag ? ` · ${idea.vibeTag}` : ''}
                          {idea.isSecretIdea && !effectiveShield && (
                            <>
                              {' · '}
                              <span className="font-medium text-[#9b2226]">
                                Secret Idea
                              </span>
                            </>
                          )}
                        </p>

                        {!effectiveShield && idea.secretNote && (
                          <p className="mt-1.5 text-[11px] text-[#4b3f32] bg-[#ece1cb] rounded px-2 py-1">
                            Note: {idea.secretNote}
                          </p>
                        )}

                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <a
                              href={searchUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium text-[#3b473e] bg-[#eae1ce] hover:bg-[#dfd3bb] transition-colors"
                            >
                              <span>Find</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>

                            {!isClaimedByOther && (
                              <button
                                type="button"
                                onClick={() => onDeleteIdea(idea.id)}
                                title="Remove idea"
                                className="p-1 rounded-md text-[#7d7363] hover:text-[#9b2226] hover:bg-[#eae1ce] transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>

                          {effectiveShield ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-[#e8e0cf] text-[#5e6a61]">
                              <EyeOff className="w-3 h-3" />
                              <span>Claims Hidden</span>
                            </span>
                          ) : isClaimedByOther ? (
                            <button
                              type="button"
                              disabled
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#e3dcd0] text-[#6d746d] cursor-not-allowed"
                            >
                              <Lock className="w-3 h-3" />
                              <span>Claimed by an Elf</span>
                            </button>
                          ) : isClaimedByYou ? (
                            <button
                              type="button"
                              onClick={() => onToggleClaim(idea.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#1b4332] text-[#faf5eb] hover:bg-[#153527] transition-colors cursor-pointer"
                            >
                              <Check className="w-3 h-3" />
                              <span>Claimed by You</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onToggleClaim(idea.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#9b2226] text-[#faf5eb] hover:bg-[#7f1d1d] transition-colors cursor-pointer"
                            >
                              <span>Claim Item</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Panel Footer Jump to Vibes & AI Generator */}
              <div className="px-4 py-2.5 border-t border-[#e5dac6] bg-[#f4ede0] flex items-center justify-between text-xs">
                <span className="text-[#5c685f]">Need AI suggestions or vibes?</span>
                <button
                  type="button"
                  onClick={onJumpToWorkspace}
                  className="inline-flex items-center gap-1 font-semibold text-[#9b2226] hover:text-[#7f1d1d] cursor-pointer"
                >
                  <span>Full Board</span>
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          )}
        </aside>
      )}

      {/* Collapsible Bottom Control Dock */}
      {selectedParticipant && (
        <div
          className={`absolute bottom-4 z-10 transition-transform duration-200 ${
            rightListOpen
              ? 'left-4 md:left-4 md:right-[374px] lg:right-[424px]'
              : 'left-1/2 -translate-x-1/2 w-[min(860px,94vw)]'
          } ${dockCollapsed ? 'translate-y-[calc(100%-36px)]' : 'translate-y-0'}`}
        >
          {/* Collapse Toggle Handle */}
          <div className="flex justify-center mb-1.5">
            <button
              type="button"
              onClick={() => setDockCollapsed((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-[#3c4d41] text-xs font-medium text-[#ede5d6] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              style={{ backgroundColor: 'rgba(20, 28, 23, 0.94)' }}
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

          {/* Main Dock Body */}
          <div
            className="rounded-xl border border-[#3c4d41] px-3.5 py-2.5 shadow-xl text-[#f6f1e7]"
            style={{ backgroundColor: 'rgba(20, 28, 23, 0.95)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              {/* Camera Presets */}
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-[#b5beaa] mr-1 hidden sm:inline">View</span>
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
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#9b2226] text-[#faf5eb]'
                          : 'bg-[#253329] text-[#dcd7ca] hover:bg-[#314236]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Knit Customizer & Actions */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowStyleControls((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    showStyleControls
                      ? 'bg-[#e9d8a6] text-[#16241c]'
                      : 'bg-[#253329] text-[#dcd7ca] hover:bg-[#314236]'
                  }`}
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Customize Knit</span>
                </button>

                <button
                  type="button"
                  onClick={onJumpToWorkspace}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#f6f1e7] text-[#16241c] hover:bg-[#e9d8a6] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Vibes &amp; AI Matcher</span>
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Inline Expandable Knit & Color Strip */}
            {showStyleControls && (
              <div className="mt-2.5 pt-2.5 border-t border-[#314036] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-[#b5beaa] mr-1">Pattern</span>
                  {KNIT_STYLES.map((st) => (
                    <button
                      key={st.value}
                      type="button"
                      onClick={() => onUpdateKnitStyle(selectedParticipant.id, st.value)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        selectedParticipant.knitStyle === st.value
                          ? 'bg-[#e9d8a6] text-[#16241c]'
                          : 'bg-[#1a241d] text-[#d4cec0] hover:bg-[#2a382e]'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#b5beaa]">Yarn</span>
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
                          active ? 'border-[#e9d8a6] scale-110' : 'border-white/25 hover:scale-105'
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
