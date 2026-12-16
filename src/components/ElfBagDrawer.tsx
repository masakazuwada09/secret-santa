import React, { useState } from 'react';
import { Check, ClipboardCopy, ShoppingBag, X } from 'lucide-react';
import { Participant, StockingIdea } from '../types';

interface ElfBagDrawerProps {
  open: boolean;
  onClose: () => void;
  participants: Participant[];
  ideas: StockingIdea[];
  onToggleBought: (ideaId: string) => void;
  onUnclaim: (ideaId: string) => void;
}

export const ElfBagDrawer: React.FC<ElfBagDrawerProps> = ({
  open,
  onClose,
  participants,
  ideas,
  onToggleBought,
  onUnclaim,
}) => {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const claimedItems = ideas.filter((i) => i.claimedBy === 'You');
  const totalSpent = claimedItems.reduce((sum, i) => sum + i.estimatedPrice, 0);
  const boughtSpent = claimedItems
    .filter((i) => i.bought)
    .reduce((sum, i) => sum + i.estimatedPrice, 0);

  // Sum of budget caps across recipients you are actively gifting to (or all non-self recipients)
  const recipientIdsWithClaims = new Set(claimedItems.map((i) => i.recipientId));
  const combinedCap = participants
    .filter((p) => !p.isYou && (recipientIdsWithClaims.size === 0 || recipientIdsWithClaims.has(p.id)))
    .reduce((sum, p) => sum + p.budgetCap, 0);

  const participantMap = new Map(participants.map((p) => [p.id, p]));

  const handleCopyList = async () => {
    const lines = claimedItems.map((item) => {
      const recip = participantMap.get(item.recipientId)?.name || 'Stocking';
      const status = item.bought ? '[Bought]' : '[To Buy]';
      return `${status} ${item.title} — $${item.estimatedPrice.toFixed(2)} (for ${recip})`;
    });
    const text =
      lines.length > 0
        ? `My Secret Santa Stocking Shopping List\nTotal: $${totalSpent.toFixed(2)}\n\n${lines.join('\n')}`
        : 'My Secret Santa Elf Bag is currently empty.';

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="My Elf Bag Shopping Tracker"
      className="fixed inset-0 z-50 flex items-end md:items-stretch justify-end bg-black/55"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full md:max-w-md max-h-[86dvh] md:max-h-none md:h-full rounded-t-3xl md:rounded-none bg-[#faf6ed] border-t md:border-t-0 md:border-l border-[#d6c8b0] flex flex-col text-[#16241c] shadow-2xl overflow-hidden">
        <div className="md:hidden flex justify-center pt-2.5 pb-1">
          <span className="w-10 h-1 rounded-full bg-[#cbbca4]" aria-hidden="true" />
        </div>
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#e5dac6] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#9b2226]" />
            <div>
              <h2 className="text-xl font-display">My Elf Bag</h2>
              <p className="text-xs text-[#57635a]">
                {claimedItems.length} claimed{' '}
                {claimedItems.length === 1 ? 'stuffer' : 'stuffers'} across all stockings
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="p-1.5 rounded-lg text-[#5d6960] hover:text-[#16241c] hover:bg-[#ede4d3] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Budget Summary */}
        <div className="px-6 py-4 bg-[#f3ecde] border-b border-[#e5dac6]">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <p className="text-[11px] text-[#5c685f]">Claimed Total</p>
              <p className="text-lg font-mono-tabular font-semibold text-[#16241c]">
                ${totalSpent.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#5c685f]">Bought So Far</p>
              <p className="text-lg font-mono-tabular font-semibold text-[#1b4332]">
                ${boughtSpent.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#5c685f]">Target Caps</p>
              <p className="text-lg font-mono-tabular font-semibold text-[#7f1d1d]">
                ${combinedCap.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="mt-3 h-2 rounded-full bg-[#dfd5c3] overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${Math.min(
                  100,
                  combinedCap > 0 ? Math.round((totalSpent / combinedCap) * 100) : 0
                )}%`,
                backgroundColor: totalSpent > combinedCap ? '#b45309' : '#1b4332',
              }}
            />
          </div>
        </div>

        {/* Claimed Items List */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
          {claimedItems.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-[#d4c7b0] rounded-xl bg-[#f5efe2] px-4">
              <p className="text-sm font-medium text-[#16241c]">
                Your Elf Bag is empty.
              </p>
              <p className="text-xs text-[#5d6960] mt-1">
                Browse any family member&apos;s stocking and click &ldquo;Claim Item&rdquo; to reserve gifts here.
              </p>
            </div>
          ) : (
            claimedItems.map((item) => {
              const recip = participantMap.get(item.recipientId);
              return (
                <div
                  key={item.id}
                  className={`p-3.5 rounded-xl border transition-colors ${
                    item.bought
                      ? 'bg-[#edf3ee] border-[#bfd3c3]'
                      : 'bg-[#f5efe2] border-[#e0d5c1]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleBought(item.id)}
                      aria-label={
                        item.bought ? 'Mark as not bought' : 'Mark as bought'
                      }
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                        item.bought
                          ? 'bg-[#1b4332] border-[#1b4332] text-white'
                          : 'bg-[#faf6ed] border-[#b7aa94] hover:border-[#1b4332]'
                      }`}
                    >
                      {item.bought && <Check className="w-3.5 h-3.5" />}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={`text-sm font-semibold ${
                            item.bought
                              ? 'line-through text-[#526056]'
                              : 'text-[#16241c]'
                          }`}
                        >
                          {item.title}
                        </p>
                        <span className="text-xs font-mono-tabular font-semibold text-[#1b4332] shrink-0">
                          ${item.estimatedPrice.toFixed(2)}
                        </span>
                      </div>

                      <div className="mt-1 flex items-center justify-between text-xs text-[#5d6960]">
                        <span>
                          For {recip?.name || 'Recipient'} · {item.category}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUnclaim(item.id)}
                          className="text-[#9b2226] hover:underline cursor-pointer"
                        >
                          Release
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-[#e5dac6] bg-[#f3ecde]">
          <button
            type="button"
            onClick={handleCopyList}
            disabled={claimedItems.length === 0}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#1b4332] text-[#faf5eb] hover:bg-[#143326] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                <span>Copied Shopping List!</span>
              </>
            ) : (
              <>
                <ClipboardCopy className="w-4 h-4" />
                <span>Copy Shopping List</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
