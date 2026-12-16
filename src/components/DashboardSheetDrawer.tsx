import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Lock,
  PanelRightClose,
  Plus,
  ShieldCheck,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import {
  AiSuggestion,
  BUDGET_PRESETS,
  BudgetCap,
  Participant,
  PublicProfile,
  StockingIdea,
  UserAccount,
  WishlistItem,
} from '../types';
import { VibePromptsPanel } from './VibePromptsPanel';
import { AiGeneratorPanel } from './AiGeneratorPanel';
import { WishlistBoard } from './WishlistBoard';

export type BoardTab = 'all' | 'stocking' | 'vibes' | 'ai' | 'wishlist';
export type MobileSheetSnap = 'closed' | 'expanded';

interface DashboardSheetDrawerProps {
  account: UserAccount;
  selectedParticipant: Participant | null;
  ideas: StockingIdea[];
  publicProfiles: PublicProfile[];
  wishlists: WishlistItem[];
  spoilerShield: boolean;
  activeTagFilter: string | null;
  activeTab: BoardTab;
  onChangeTab: (tab: BoardTab) => void;
  desktopOpen: boolean;
  onCloseDesktop: () => void;
  mobileSnap: MobileSheetSnap;
  onChangeMobileSnap: (snap: MobileSheetSnap) => void;
  onToggleSpoilerShield: () => void;
  onFilterByTag: (tag: string | null) => void;
  onToggleClaim: (ideaId: string) => void;
  onDeleteIdea: (ideaId: string) => void;
  onOpenAddSecretModal: () => void;
  onOpenAddPersonModal: () => void;
  onOpenEditStockingModal: (participant: Participant) => void;
  onUpdateBudgetCap: (participantId: string, cap: BudgetCap) => void;
  onSavePromptAnswer: (participantId: string, promptId: string, newAnswer: string) => void;
  onAddCustomPrompt: (participantId: string, prompt: string, answer: string) => void;
  onAddAiSuggestion: (recipientId: string, suggestion: AiSuggestion) => void;
  onCreateWish: (input: {
    title: string;
    estimatedPrice: number;
    category: string;
    note: string;
  }) => Promise<void>;
  onDeleteWish: (wishId: string) => Promise<void>;
  onToggleNotice: (item: WishlistItem) => Promise<void>;
  onToggleGifted: (item: WishlistItem) => Promise<void>;
}

export const DashboardSheetDrawer: React.FC<DashboardSheetDrawerProps> = ({
  account,
  selectedParticipant,
  ideas,
  publicProfiles,
  wishlists,
  spoilerShield,
  activeTagFilter,
  activeTab,
  onChangeTab,
  desktopOpen,
  onCloseDesktop,
  mobileSnap,
  onChangeMobileSnap,
  onToggleSpoilerShield,
  onFilterByTag,
  onToggleClaim,
  onDeleteIdea,
  onOpenAddSecretModal,
  onOpenAddPersonModal,
  onOpenEditStockingModal,
  onUpdateBudgetCap,
  onSavePromptAnswer,
  onAddCustomPrompt,
  onAddAiSuggestion,
  onCreateWish,
  onDeleteWish,
  onToggleNotice,
  onToggleGifted,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [customCapDraft, setCustomCapDraft] = useState<string>(
    selectedParticipant ? String(selectedParticipant.budgetCap) : '15'
  );

  // Mobile drag-to-resize state
  const dragStateRef = useRef<{
    active: boolean;
    startY: number;
    startHeightPx: number;
  } | null>(null);
  const [dragHeightPx, setDragHeightPx] = useState<number | null>(null);

  useEffect(() => {
    if (selectedParticipant) {
      setCustomCapDraft(String(selectedParticipant.budgetCap));
    }
  }, [selectedParticipant?.id, selectedParticipant?.budgetCap]);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [activeTab, selectedParticipant?.id]);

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

  const getFullMobileHeightPx = (): number => {
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
    return Math.max(420, vh - 56);
  };

  const handlePointerDownHandle = (e: React.PointerEvent<HTMLDivElement>) => {
    if (typeof window === 'undefined' || window.innerWidth >= 768 || mobileSnap === 'closed') {
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    const startH = getFullMobileHeightPx();
    dragStateRef.current = {
      active: true,
      startY: e.clientY,
      startHeightPx: startH,
    };
    setDragHeightPx(startH);
  };

  const handlePointerMoveHandle = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag?.active) return;
    const maxH = getFullMobileHeightPx();
    const deltaY = drag.startY - e.clientY;
    const nextH = Math.min(maxH, Math.max(120, drag.startHeightPx + deltaY));
    setDragHeightPx(nextH);
  };

  const handlePointerUpHandle = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag?.active) return;
    dragStateRef.current = null;
    const deltaY = drag.startY - e.clientY;
    setDragHeightPx(null);

    if (deltaY < -70) {
      onChangeMobileSnap('closed');
    }
  };

  const tabs: Array<{ id: BoardTab; label: string }> = [
    { id: 'all', label: 'All Board' },
    { id: 'stocking', label: `Stocking (${visibleIdeas.length})` },
    { id: 'vibes', label: 'Vibe Prompts' },
    { id: 'ai', label: 'AI Stuffer' },
    { id: 'wishlist', label: `Wishes (${wishlists.length})` },
  ];

  const renderInnerBoard = () => {
    if (!selectedParticipant) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
          <h2 className="text-2xl font-display text-[#16241c]">
            Hang Your First Stocking
          </h2>
          <p className="text-sm text-[#57635a] max-w-sm leading-relaxed">
            Add your first friend, partner, or family member to unlock vibe prompts, secret elf ideas, AI stuffer matching, and wishlists.
          </p>
          <button
            type="button"
            onClick={onOpenAddPersonModal}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#9b2226] text-[#faf5eb] hover:bg-[#7f1d1d] transition-colors cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add First Person</span>
          </button>
        </div>
      );
    }

    return (
      <>
        {/* Sticky Board Header & Tab Switcher */}
        <div className="px-4 sm:px-5 pt-2.5 md:pt-4 pb-3 border-b border-[#e5dac6] bg-[#f4ede0] shrink-0 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[#7f1d1d] truncate">
                Currently Viewing Stocking · {selectedParticipant.ageOrVibe}
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                <h2 className="text-xl sm:text-2xl font-display text-[#16241c] truncate">
                  {selectedParticipant.name}&apos;s Micro-Gifting Board
                </h2>
                {effectiveShield && (
                  <ShieldCheck
                    className="w-4 h-4 text-[#1b4332] shrink-0"
                    aria-label="Spoiler Shield Active"
                  />
                )}
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => onOpenEditStockingModal(selectedParticipant)}
                title="Edit stocking"
                className="p-2 rounded-lg text-[#5d6960] hover:text-[#16241c] hover:bg-[#e7decb] transition-colors cursor-pointer"
              >
                <Edit3 className="w-4 h-4" />
              </button>

              {/* Desktop slide close */}
              <button
                type="button"
                onClick={onCloseDesktop}
                title="Hide slide menu"
                className="hidden md:inline-flex p-2 rounded-lg text-[#5d6960] hover:text-[#16241c] hover:bg-[#e7decb] transition-colors cursor-pointer"
              >
                <PanelRightClose className="w-4 h-4" />
              </button>

              {/* Mobile close icon only */}
              <button
                type="button"
                onClick={() => onChangeMobileSnap('closed')}
                aria-label="Close board"
                title="Close"
                className="inline-flex md:hidden p-2 rounded-lg text-[#5d6960] hover:text-[#16241c] hover:bg-[#e7decb] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Budget Cap & Quick Actions Row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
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
                    if (e.key === 'Enter') e.currentTarget.blur();
                  }}
                  className="w-10 px-1 py-0.5 bg-transparent text-[11px] font-mono-tabular font-semibold text-[#16241c] focus:outline-none"
                />
              </div>
            </div>

            {!selectedParticipant.isYou && (
              <button
                type="button"
                onClick={onToggleSpoilerShield}
                title="Mask claimed items and secret elf notes"
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                  effectiveShield
                    ? 'bg-[#1b4332] text-[#faf5eb] border-[#1b4332]'
                    : 'bg-[#faf6ed] text-[#16241c] border-[#cfc2ab] hover:bg-[#ebe2cf]'
                }`}
              >
                {effectiveShield ? (
                  <EyeOff className="w-3 h-3" />
                ) : (
                  <Eye className="w-3 h-3" />
                )}
                <span>Shield</span>
              </button>
            )}
          </div>

          {/* Section Switcher Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onChangeTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#9b2226] text-[#faf5eb]'
                      : 'bg-[#ebe2cf] text-[#455147] hover:text-[#16241c] hover:bg-[#e1d5be]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Board Sections */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-5"
        >
          {/* 1. Stocking Stuffers List */}
          {(activeTab === 'all' || activeTab === 'stocking') && (
            <section className="bg-[#faf6ed] border border-[#ddd2bf] rounded-2xl p-4 sm:p-5 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#e8dfd0]">
                <div>
                  <h3 className="text-xl font-display text-[#16241c]">
                    {selectedParticipant.name}&apos;s Stocking List
                  </h3>
                  <p className="text-xs text-[#57635a] mt-0.5">
                    Under{' '}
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

                <button
                  type="button"
                  onClick={onOpenAddSecretModal}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#9b2226] text-[#faf5eb] hover:bg-[#7f1d1d] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Secret Idea</span>
                </button>
              </div>

              {activeTagFilter && (
                <div className="px-3 py-2 rounded-lg bg-[#f2e8d4] border border-[#e2d4ba] flex items-center justify-between text-xs text-[#7f1d1d]">
                  <span className="truncate">Filtered: {activeTagFilter}</span>
                  <button
                    type="button"
                    onClick={() => onFilterByTag(null)}
                    className="underline font-semibold ml-2 shrink-0 cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              )}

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
                <div className="py-6 px-4 text-center rounded-xl border border-dashed border-[#d4c7b0] bg-[#f5efe2]">
                  <p className="text-sm font-medium text-[#16241c]">
                    No ideas in this stocking yet.
                  </p>
                  <p className="text-xs text-[#5c685f] mt-1">
                    Add a Secret Idea above or run the AI Stuffer Generator below.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {visibleIdeas.map((idea) => {
                    const isClaimedByYou = idea.claimedBy === 'You';
                    const isClaimedByOther = idea.claimedBy === 'Another Elf';
                    const overCap = idea.estimatedPrice > selectedParticipant.budgetCap;
                    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(
                      idea.searchQuery || idea.title
                    )}`;

                    return (
                      <div
                        key={idea.id}
                        className="p-3.5 rounded-xl bg-[#f5efe2] border border-[#e2d7c4]"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-sm font-semibold text-[#16241c] leading-snug">
                            {idea.title}
                          </h4>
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
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium text-[#3b473e] bg-[#eae1ce] hover:bg-[#dfd3bb] transition-colors"
                            >
                              <span>Find</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>

                            {!isClaimedByOther && (
                              <button
                                type="button"
                                onClick={() => onDeleteIdea(idea.id)}
                                title="Remove idea"
                                className="p-1.5 rounded-md text-[#7d7363] hover:text-[#9b2226] hover:bg-[#eae1ce] transition-colors cursor-pointer"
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
                  })}
                </div>
              )}
            </section>
          )}

          {/* 2. Vibe & Category Prompts */}
          {(activeTab === 'all' || activeTab === 'vibes') && (
            <VibePromptsPanel
              compact
              participant={selectedParticipant}
              activeTagFilter={activeTagFilter}
              onFilterByTag={(tag) => {
                onFilterByTag(tag);
                if (tag && activeTab === 'vibes') {
                  onChangeTab('all');
                }
              }}
              onSavePromptAnswer={onSavePromptAnswer}
              onAddCustomPrompt={onAddCustomPrompt}
            />
          )}

          {/* 3. AI Stuffer Generator */}
          {(activeTab === 'all' || activeTab === 'ai') && (
            <AiGeneratorPanel
              compact
              participant={selectedParticipant}
              onAddSuggestionToStocking={onAddAiSuggestion}
            />
          )}

          {/* 4. Share Wishes for Santa & Fellow Elves */}
          {(activeTab === 'all' || activeTab === 'wishlist') && (
            <WishlistBoard
              compact
              account={account}
              publicProfiles={publicProfiles}
              wishlists={wishlists}
              onCreateWish={onCreateWish}
              onDeleteWish={onDeleteWish}
              onToggleNotice={onToggleNotice}
              onToggleGifted={onToggleGifted}
            />
          )}
        </div>
      </>
    );
  };

  const isMobileOpen = mobileSnap !== 'closed';

  const mobileSheetStyle: React.CSSProperties =
    dragHeightPx !== null
      ? { height: `${dragHeightPx}px`, transition: 'none' }
      : { height: 'calc(100dvh - 56px)' };

  return (
    <>
      {/* DESKTOP VIEW: Slide-Over Menu */}
      <aside
        aria-label="Micro-Gifting Board Slide Menu"
        aria-hidden={!desktopOpen}
        className={`hidden md:flex flex-col absolute top-3 right-3 bottom-3 z-20 w-[min(520px,46vw)] min-w-[400px] rounded-2xl border border-[#d6c8b0] text-[#16241c] shadow-2xl overflow-hidden transition-transform duration-300 ease-out ${
          desktopOpen
            ? 'translate-x-0 pointer-events-auto'
            : 'translate-x-[calc(100%+28px)] pointer-events-none'
        }`}
        style={{ backgroundColor: 'rgba(250, 246, 237, 0.97)' }}
      >
        {renderInnerBoard()}
      </aside>

      {/* MOBILE VIEW: Full-Height Bottom Sheet with close icon */}
      {isMobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-20 bg-black/40 backdrop-blur-[1px]"
          onClick={() => onChangeMobileSnap('closed')}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Micro-Gifting Board Bottom Sheet"
        aria-hidden={!isMobileOpen}
        style={mobileSheetStyle}
        className={`flex md:hidden flex-col fixed inset-x-0 bottom-0 z-30 rounded-t-3xl border-t border-[#d6c8b0] bg-[#faf6ed] text-[#16241c] shadow-[0_-12px_40px_rgba(0,0,0,0.4)] overflow-hidden transition-transform duration-300 ease-out ${
          isMobileOpen
            ? 'translate-y-0 pointer-events-auto'
            : 'translate-y-full pointer-events-none'
        }`}
      >
        {/* Drag Handle Bar */}
        <div
          onPointerDown={handlePointerDownHandle}
          onPointerMove={handlePointerMoveHandle}
          onPointerUp={handlePointerUpHandle}
          onPointerCancel={handlePointerUpHandle}
          className="touch-none select-none cursor-grab active:cursor-grabbing px-4 pt-2.5 pb-1 bg-[#f4ede0] flex flex-col items-center shrink-0"
        >
          <span className="w-11 h-1.5 rounded-full bg-[#c9baa0]" aria-hidden="true" />
        </div>

        {renderInnerBoard()}
      </aside>
    </>
  );
};
