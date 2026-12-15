import React from 'react';
import { UserPlus } from 'lucide-react';
import { Participant, StockingIdea } from '../types';
import { StockingAvatar } from './StockingAvatar';

interface MantelBarProps {
  participants: Participant[];
  ideas: StockingIdea[];
  selectedId: string;
  onSelect: (id: string) => void;
  onAddPerson: () => void;
}

export const MantelBar: React.FC<MantelBarProps> = ({
  participants,
  ideas,
  selectedId,
  onSelect,
  onAddPerson,
}) => {
  return (
    <div
      id="mantel-stage"
      className="w-full bg-[#1b2b22] border-b border-[#2e4236] px-4 sm:px-6 py-2.5"
    >
      <div className="max-w-[1400px] mx-auto flex items-center gap-3 overflow-x-auto">
        <div className="hidden lg:block pr-3 border-r border-[#31473a] shrink-0">
          <p className="text-xs font-medium text-[#d4c39a] whitespace-nowrap">
            Stocking Mantel
          </p>
          <p className="text-[11px] text-[#9fb0a4] whitespace-nowrap">
            {participants.length === 0 ? 'Add your first stocking' : 'Select a stocking'}
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-1 min-w-0">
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
                className={`flex items-center gap-3 px-3.5 py-2 rounded-xl border text-left transition-colors cursor-pointer shrink-0 min-w-[185px] sm:min-w-[205px] ${
                  isSelected
                    ? 'bg-[#f6f1e7] text-[#16241c] border-[#d4af37]'
                    : 'bg-[#22352a] text-[#efe9dc] border-[#31473a] hover:bg-[#2a4134]'
                }`}
              >
                <StockingAvatar
                  primaryColor={p.primaryColor}
                  accentColor={p.accentColor}
                  cuffColor={p.cuffColor}
                  knitStyle={p.knitStyle}
                  monogram={p.monogram}
                  size={38}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold truncate">
                      {p.name}
                      {p.isYou ? ' (You)' : ''}
                    </span>
                    <span
                      className={`text-xs font-mono-tabular shrink-0 ${
                        isSelected ? 'text-[#7f1d1d]' : 'text-[#e9d8a6]'
                      }`}
                    >
                      ${p.budgetCap} cap
                    </span>
                  </div>

                  {/* Quick Progress Indicator */}
                  <div className="mt-1.5 flex items-center gap-2">
                    <div
                      className={`h-1.5 flex-1 rounded-full overflow-hidden ${
                        isSelected ? 'bg-[#dfd5c3]' : 'bg-[#15211a]'
                      }`}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${p.isYou ? 100 : progressPct}%`,
                          backgroundColor: p.isYou
                            ? '#c9a227'
                            : isSelected
                            ? '#9b2226'
                            : '#52b788',
                        }}
                      />
                    </div>
                    <span
                      className={`text-[11px] font-mono-tabular whitespace-nowrap ${
                        isSelected ? 'text-[#526056]' : 'text-[#a5b8ab]'
                      }`}
                    >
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
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-dashed border-[#4e6b58] text-xs font-semibold text-[#e9d8a6] hover:bg-[#253a2d] hover:border-[#e9d8a6] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Person</span>
          </button>
        </div>
      </div>
    </div>
  );
};
