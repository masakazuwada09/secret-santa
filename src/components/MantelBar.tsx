import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, UserPlus } from 'lucide-react';
import { Participant, StockingIdea } from '../types';
import { StockingAvatar } from './StockingAvatar';

interface MantelBarProps {
  participants: Participant[];
  ideas: StockingIdea[];
  selectedId: string;
  desktopDrawerOpen: boolean;
  onSelect: (id: string) => void;
  onAddPerson: () => void;
}

export const MantelBar: React.FC<MantelBarProps> = ({
  participants,
  ideas,
  selectedId,
  desktopDrawerOpen,
  onSelect,
  onAddPerson,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollArrows = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollArrows();
    const el = scrollRef.current;
    if (!el) return;
    const ro = new ResizeObserver(updateScrollArrows);
    ro.observe(el);
    window.addEventListener('resize', updateScrollArrows);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateScrollArrows);
    };
  }, [participants.length, desktopDrawerOpen, updateScrollArrows]);

  const scrollByAmount = (dir: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 240, behavior: 'smooth' });
  };

  return (
    <div
      id="mantel-stage"
      className={`pointer-events-none absolute top-0 left-0 z-10 px-3 sm:px-5 pt-3 transition-all duration-300 ${
        desktopDrawerOpen
          ? 'right-0 md:right-[min(540px,calc(46vw+20px))]'
          : 'right-0'
      }`}
    >
      <div className="max-w-[1400px] mx-auto flex items-center gap-2">
        {/* Desktop Left Chevron */}
        <button
          type="button"
          onClick={() => scrollByAmount(-1)}
          disabled={!canScrollLeft}
          aria-label="Scroll stockings left"
          title="Scroll left"
          className={`pointer-events-auto hidden md:inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#faf6ed]/85 backdrop-blur-sm border border-[#e2d7c4] text-[#16241c] shadow-sm transition-opacity shrink-0 ${
            canScrollLeft
              ? 'opacity-95 hover:bg-[#faf6ed] cursor-pointer'
              : 'opacity-30 cursor-default'
          }`}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Swipeable List (no scrollbar) */}
        <div
          ref={scrollRef}
          onScroll={updateScrollArrows}
          className="pointer-events-auto no-scrollbar flex items-center gap-2.5 flex-1 min-w-0 overflow-x-auto scroll-smooth py-0.5"
        >
          {participants.map((p) => {
            const isSelected = p.id === selectedId;
            const pIdeas = ideas.filter((i) => i.recipientId === p.id);
            const visibleIdeas = p.isYou
              ? pIdeas.filter((i) => !i.isSecretIdea)
              : pIdeas;
            const claimedCount = p.isYou
              ? 0
              : visibleIdeas.filter((i) => i.claimedBy !== null).length;
            const totalCount = visibleIdeas.length;
            const progressPct =
              totalCount > 0 ? Math.round((claimedCount / totalCount) * 100) : 0;

            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelect(p.id)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer shrink-0 min-w-[175px] sm:min-w-[195px] [text-shadow:0_1px_4px_rgba(0,0,0,0.85)] ${
                  isSelected
                    ? 'bg-white/15 backdrop-blur-sm text-[#faf5eb] border-[#e9d8a6] shadow-md'
                    : 'bg-transparent text-[#faf5eb] border-white/25 hover:bg-white/10'
                }`}
              >
                <StockingAvatar
                  primaryColor={p.primaryColor}
                  accentColor={p.accentColor}
                  cuffColor={p.cuffColor}
                  knitStyle={p.knitStyle}
                  monogram={p.monogram}
                  size={34}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm font-semibold truncate">
                      {p.name}
                      {p.isYou ? ' (You)' : ''}
                    </span>
                    <span className="text-[11px] font-mono-tabular shrink-0 text-[#e9d8a6]">
                      ${p.budgetCap}
                    </span>
                  </div>

                  {/* Quick Progress Indicator */}
                  <div className="mt-1 flex items-center gap-2">
                    <div className="h-1.5 flex-1 rounded-full overflow-hidden bg-black/35">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${p.isYou ? 100 : progressPct}%`,
                          backgroundColor: p.isYou
                            ? '#e9d8a6'
                            : isSelected
                            ? '#9b2226'
                            : '#52b788',
                        }}
                      />
                    </div>
                    <span className="text-[10px] font-mono-tabular whitespace-nowrap text-[#e5dfd2]">
                      {p.isYou ? `${totalCount} wishes` : `${claimedCount}/${totalCount}`}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}

          <button
            type="button"
            onClick={onAddPerson}
            aria-label="Add Person"
            title="Add Person"
            className="inline-flex items-center justify-center w-11 h-11 rounded-xl border border-dashed border-white/35 bg-transparent text-[#e9d8a6] hover:bg-white/10 hover:border-[#e9d8a6] transition-colors cursor-pointer shrink-0"
          >
            <UserPlus className="w-4 h-4" />
          </button>
        </div>

        {/* Desktop Right Chevron */}
        <button
          type="button"
          onClick={() => scrollByAmount(1)}
          disabled={!canScrollRight}
          aria-label="Scroll stockings right"
          title="Scroll right"
          className={`pointer-events-auto hidden md:inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#faf6ed]/85 backdrop-blur-sm border border-[#e2d7c4] text-[#16241c] shadow-sm transition-opacity shrink-0 ${
            canScrollRight
              ? 'opacity-95 hover:bg-[#faf6ed] cursor-pointer'
              : 'opacity-30 cursor-default'
          }`}
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
