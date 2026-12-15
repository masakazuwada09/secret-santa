import React, { useState } from 'react';
import { X } from 'lucide-react';
import { IdeaCategory, Participant } from '../types';
import { STANDARD_PROMPTS } from '../data/defaultData';

interface AddSecretIdeaModalProps {
  participant: Participant;
  onClose: () => void;
  onSave: (payload: {
    title: string;
    estimatedPrice: number;
    category: IdeaCategory;
    vibeTag: string;
    secretNote?: string;
    claimImmediately: boolean;
  }) => void;
}

const CATEGORIES: IdeaCategory[] = [
  'Nostalgic Treat',
  'Cozy Essential',
  'Clever Gadget',
  'Desk & Travel',
  'Hobby Gem',
];

export const AddSecretIdeaModal: React.FC<AddSecretIdeaModalProps> = ({
  participant,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState(
    Math.min(10, participant.budgetCap).toString()
  );
  const [category, setCategory] = useState<IdeaCategory>('Hobby Gem');
  const [vibeTag, setVibeTag] = useState<string>(
    participant.hobbies[0] || STANDARD_PROMPTS[0]
  );
  const [secretNote, setSecretNote] = useState('');
  const [claimImmediately, setClaimImmediately] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const numericPrice = Math.max(0.5, Math.round(Number(price || 5) * 100) / 100);
    onSave({
      title: title.trim(),
      estimatedPrice: numericPrice,
      category,
      vibeTag: vibeTag.trim() || 'Thoughtful surprise',
      secretNote: secretNote.trim() || undefined,
      claimImmediately: participant.isYou ? false : claimImmediately,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-secret-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
    >
      <div className="w-full max-w-lg rounded-2xl bg-[#faf6ed] border border-[#d6c8b0] p-6 shadow-2xl text-[#16241c]">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#e8dfd0]">
          <div>
            <h2
              id="add-secret-modal-title"
              className="text-xl font-display text-[#16241c]"
            >
              Add Secret Idea for {participant.name}
            </h2>
            <p className="text-xs text-[#57635a] mt-1">
              Target budget cap: ${participant.budgetCap} · Hidden when Spoiler Shield is on.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-[#5d6960] hover:text-[#16241c] hover:bg-[#ede4d3] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#3b473e] mb-1">
              Stocking Stuffer Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Mini Brass Espresso Tamper Keychain"
              className="w-full px-3 py-2 text-sm rounded-lg bg-[#f5efe2] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
              required
              autoFocus
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#3b473e] mb-1">
                Estimated Price ($)
              </label>
              <input
                type="number"
                step="0.25"
                min="0.50"
                max="100"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono-tabular rounded-lg bg-[#f5efe2] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3b473e] mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as IdeaCategory)}
                className="w-full px-3 py-2 text-sm rounded-lg bg-[#f5efe2] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#3b473e] mb-1">
              Matching Vibe / Hobby Tag
            </label>
            <input
              type="text"
              value={vibeTag}
              onChange={(e) => setVibeTag(e.target.value)}
              placeholder="e.g., Something cozy"
              className="w-full px-3 py-2 text-sm rounded-lg bg-[#f5efe2] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#3b473e] mb-1">
              Secret Elf Note (Optional)
            </label>
            <textarea
              rows={2}
              value={secretNote}
              onChange={(e) => setSecretNote(e.target.value)}
              placeholder="Where to buy it, color preference, or inside joke..."
              className="w-full px-3 py-2 text-sm rounded-lg bg-[#f5efe2] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
            />
          </div>

          {!participant.isYou && (
            <label className="flex items-center gap-2.5 text-sm text-[#2c382f] cursor-pointer">
              <input
                type="checkbox"
                checked={claimImmediately}
                onChange={(e) => setClaimImmediately(e.target.checked)}
                className="w-4 h-4 accent-[#1b4332] rounded"
              />
              <span>Claim this item right away in My Elf Bag</span>
            </label>
          )}

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-[#526056] hover:text-[#16241c] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#9b2226] text-[#faf5eb] hover:bg-[#7f1d1d] transition-colors cursor-pointer"
            >
              Tuck Into Stocking
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
