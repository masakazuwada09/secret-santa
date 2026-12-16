import React, { useMemo, useState } from 'react';
import { Check, Gift, HeartHandshake, Plus, Sparkles, Trash2, Users } from 'lucide-react';
import { IdeaCategory, PublicProfile, UserAccount, WishlistItem } from '../types';

const WISH_CATEGORIES: IdeaCategory[] = [
  'Nostalgic Treat',
  'Cozy Essential',
  'Clever Gadget',
  'Desk & Travel',
  'Hobby Gem',
];

interface WishlistBoardProps {
  account: UserAccount;
  publicProfiles: PublicProfile[];
  wishlists: WishlistItem[];
  onCreateWish: (input: {
    title: string;
    estimatedPrice: number;
    category: string;
    note: string;
  }) => Promise<void>;
  onDeleteWish: (wishId: string) => Promise<void>;
  onToggleNotice: (item: WishlistItem) => Promise<void>;
  onToggleGifted: (item: WishlistItem) => Promise<void>;
  compact?: boolean;
}

export const WishlistBoard: React.FC<WishlistBoardProps> = ({
  account,
  publicProfiles,
  wishlists,
  onCreateWish,
  onDeleteWish,
  onToggleNotice,
  onToggleGifted,
  compact = false,
}) => {
  const [activeTab, setActiveTab] = useState<'mine' | 'community'>('mine');
  const [title, setTitle] = useState('');
  const [estimatedPrice, setEstimatedPrice] = useState('15');
  const [category, setCategory] = useState<IdeaCategory>('Cozy Essential');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const myWishes = useMemo(
    () => wishlists.filter((w) => w.ownerUid === account.uid),
    [wishlists, account.uid]
  );

  const communityWishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return wishlists
      .filter((w) => w.ownerUid !== account.uid)
      .filter((w) => {
        if (!q) return true;
        return (
          w.title.toLowerCase().includes(q) ||
          w.ownerName.toLowerCase().includes(q) ||
          w.category.toLowerCase().includes(q) ||
          w.note.toLowerCase().includes(q)
        );
      });
  }, [wishlists, account.uid, searchQuery]);

  const profileMap = useMemo(() => {
    const map = new Map<string, PublicProfile>();
    publicProfiles.forEach((p) => map.set(p.uid, p));
    return map;
  }, [publicProfiles]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || submitting) return;
    setSubmitting(true);
    try {
      const numericPrice = Number(estimatedPrice);
      await onCreateWish({
        title: title.trim(),
        estimatedPrice:
          Number.isFinite(numericPrice) && numericPrice >= 1 && numericPrice <= 500
            ? numericPrice
            : 15,
        category,
        note: note.trim(),
      });
      setTitle('');
      setNote('');
      setEstimatedPrice(String(account.budgetCap || 15));
    } finally {
      setSubmitting(false);
    }
  };

  const runAction = async (id: string, fn: () => Promise<void>) => {
    setBusyId(id);
    try {
      await fn();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section
      id="wishlist-board"
      className={`bg-[#faf6ed] border border-[#ddd2bf] rounded-2xl ${
        compact ? 'p-4 sm:p-5 space-y-5' : 'p-6 space-y-6'
      }`}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#e8dfd0]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#9b2226]">
            Holiday Wishlist Exchange
          </p>
          <h2 className="text-2xl font-display text-[#16241c] mt-0.5">
            Share Wishes for Santa &amp; Fellow Elves
          </h2>
          <p className="text-sm text-[#57635a] mt-1">
            Post items you&apos;d love to unwrap so Santa or another elf can notice and tend to gift you.
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-[#efe7d6] border border-[#ddd0b8] p-1 self-start">
          <button
            type="button"
            onClick={() => setActiveTab('mine')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'mine'
                ? 'bg-[#1b4332] text-[#faf5eb]'
                : 'text-[#4c584f] hover:text-[#16241c]'
            }`}
          >
            <Gift className="w-3.5 h-3.5" />
            <span>My Wishlist ({myWishes.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('community')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'community'
                ? 'bg-[#9b2226] text-[#faf5eb]'
                : 'text-[#4c584f] hover:text-[#16241c]'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Community Wishes ({communityWishes.length})</span>
          </button>
        </div>
      </div>

      {activeTab === 'mine' ? (
        <div
          className={`grid grid-cols-1 gap-5 items-start ${
            compact ? '' : 'lg:grid-cols-12 gap-6'
          }`}
        >
          <form
            onSubmit={handleSubmit}
            className={`${
              compact ? '' : 'lg:col-span-5'
            } p-4 sm:p-5 rounded-xl bg-[#f3ecde] border border-[#dcd0bc] space-y-4`}
          >
            <h3 className="text-base font-display text-[#16241c]">
              Add to Your Public Wishlist
            </h3>

            <div>
              <label className="block text-xs font-medium text-[#3b473e] mb-1">
                Wish Item
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={120}
                placeholder="e.g., Matcha whisk set or brass bookmark"
                className="w-full px-3 py-2 text-sm rounded-lg bg-[#faf6ed] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#3b473e] mb-1">
                  Est. Price ($)
                </label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  step="1"
                  value={estimatedPrice}
                  onChange={(e) => setEstimatedPrice(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-tabular rounded-lg bg-[#faf6ed] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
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
                  className="w-full px-3 py-2 text-sm rounded-lg bg-[#faf6ed] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
                >
                  {WISH_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3b473e] mb-1">
                Clue or Note for Santa (optional)
              </label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={260}
                rows={2}
                placeholder="Favorite color, scent, size, or link clue..."
                className="w-full px-3 py-2 text-sm rounded-lg bg-[#faf6ed] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332] resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !title.trim()}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#9b2226] text-[#faf5eb] hover:bg-[#7f1d1d] disabled:opacity-50 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{submitting ? 'Hanging on Wishlist...' : 'Post Wish for Santa'}</span>
            </button>
          </form>

          <div className={`${compact ? '' : 'lg:col-span-7'} space-y-3`}>
            {myWishes.length === 0 ? (
              <div className="p-8 rounded-xl border border-dashed border-[#d4c6ae] bg-[#f5efe2] text-center space-y-2">
                <Sparkles className="w-6 h-6 text-[#9b2226] mx-auto" />
                <p className="text-sm font-medium text-[#16241c]">
                  Your public wishlist is empty
                </p>
                <p className="text-xs text-[#636f66]">
                  Add a wish on the left so Santa and other elves know what will brighten your stocking.
                </p>
              </div>
            ) : (
              myWishes.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl bg-[#f5efe2] border border-[#e2d7c4] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-[#16241c]">
                        {item.title}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#ebe2cf] text-[11px] font-mono-tabular font-semibold text-[#1b4332]">
                        ${item.estimatedPrice}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#faf6ed] border border-[#ded2bd] text-[11px] text-[#57635a]">
                        {item.category}
                      </span>
                    </div>
                    {item.note && (
                      <p className="text-xs text-[#57635a] leading-relaxed">{item.note}</p>
                    )}
                    <div className="pt-1 flex flex-wrap items-center gap-2 text-xs">
                      {item.gifted ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#1b4332] text-[#faf5eb] font-medium">
                          <Check className="w-3 h-3" />
                          Gifted{item.noticedBy ? ` by ${item.noticedBy}` : ''}
                        </span>
                      ) : item.noticedBy ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#f4e4c1] text-[#6d4c0d] font-medium">
                          <HeartHandshake className="w-3 h-3" />
                          Noticed by {item.noticedBy}
                        </span>
                      ) : (
                        <span className="text-[#737c73] italic">
                          Waiting for Santa or an elf to notice
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => void runAction(item.id, () => onToggleGifted(item))}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        item.gifted
                          ? 'bg-[#efe7d6] border-[#cfc2ab] text-[#4c584f]'
                          : 'bg-[#faf6ed] border-[#1b4332] text-[#1b4332] hover:bg-[#1b4332] hover:text-[#faf5eb]'
                      }`}
                    >
                      {item.gifted ? 'Unmark Gifted' : 'Mark Received'}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => void runAction(item.id, () => onDeleteWish(item.id))}
                      title="Remove wish"
                      className="p-2 rounded-lg text-[#7f1d1d] hover:bg-[#f3dede] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-[#57635a]">
              Spot a wish from another elf? Click <strong className="text-[#16241c]">Notice &amp; Tend to Gift</strong> to let everyone know you&apos;ve got it covered.
            </p>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search wishes or names..."
              className="w-full sm:w-64 px-3 py-2 text-xs rounded-lg bg-[#f3ecde] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
            />
          </div>

          {communityWishes.length === 0 ? (
            <div className="p-8 rounded-xl border border-dashed border-[#d4c6ae] bg-[#f5efe2] text-center space-y-2">
              <Gift className="w-6 h-6 text-[#1b4332] mx-auto" />
              <p className="text-sm font-medium text-[#16241c]">
                No community wishes match right now
              </p>
              <p className="text-xs text-[#636f66]">
                As other elves post wishes to their stockings, they&apos;ll appear here for gifting.
              </p>
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 gap-4 ${
                compact ? '' : 'md:grid-cols-2'
              }`}
            >
              {communityWishes.map((item) => {
                const ownerProfile = profileMap.get(item.ownerUid);
                const photo = item.ownerPhotoUrl || ownerProfile?.photoUrl || '';
                const claimedByMe = item.noticedByUid === account.uid;
                const claimedByOther = Boolean(item.noticedByUid) && !claimedByMe;

                return (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl bg-[#f5efe2] border border-[#e2d7c4] flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {photo ? (
                            <img
                              src={photo}
                              alt={item.ownerName}
                              className="w-9 h-9 rounded-full object-cover border border-[#d6c9b2] shrink-0"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div
                              className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 border border-[#d6c9b2]"
                              style={{
                                backgroundColor: ownerProfile?.primaryColor || '#9b2226',
                                color: ownerProfile?.accentColor || '#faf5eb',
                              }}
                            >
                              {item.ownerMonogram}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#16241c] truncate">
                              {item.ownerName}
                            </p>
                            <p className="text-[11px] text-[#636f66] truncate">
                              {ownerProfile?.ageOrVibe || 'Holiday Elf'}
                            </p>
                          </div>
                        </div>

                        <span className="px-2 py-1 rounded-md bg-[#ebe2cf] text-xs font-mono-tabular font-semibold text-[#1b4332] shrink-0">
                          ${item.estimatedPrice}
                        </span>
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-[#16241c]">
                          {item.title}
                        </p>
                        <p className="text-[11px] font-medium text-[#7f1d1d] mt-0.5">
                          {item.category}
                        </p>
                        {item.note && (
                          <p className="text-xs text-[#57635a] mt-1 leading-relaxed">
                            {item.note}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#e5dac6] flex items-center justify-between gap-2">
                      {item.gifted ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1b4332]">
                          <Check className="w-3.5 h-3.5" />
                          Gifted by {claimedByMe ? 'You' : item.noticedBy || 'an Elf'}
                        </span>
                      ) : claimedByOther ? (
                        <span className="text-xs font-medium text-[#6d4c0d]">
                          Noticed by {item.noticedBy}
                        </span>
                      ) : claimedByMe ? (
                        <span className="text-xs font-semibold text-[#1b4332]">
                          You noticed this wish
                        </span>
                      ) : (
                        <span className="text-xs text-[#737c73]">Available to gift</span>
                      )}

                      <div className="flex items-center gap-2 shrink-0">
                        {claimedByMe && (
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => void runAction(item.id, () => onToggleGifted(item))}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                              item.gifted
                                ? 'bg-[#ebe2cf] text-[#4c584f]'
                                : 'bg-[#1b4332] text-[#faf5eb] hover:bg-[#143326]'
                            }`}
                          >
                            {item.gifted ? 'Gifted ✓' : 'Mark Gifted'}
                          </button>
                        )}
                        {!claimedByOther && (
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => void runAction(item.id, () => onToggleNotice(item))}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                              claimedByMe
                                ? 'bg-[#f3dede] text-[#7f1d1d] hover:bg-[#ead0d0]'
                                : 'bg-[#9b2226] text-[#faf5eb] hover:bg-[#7f1d1d]'
                            }`}
                          >
                            {claimedByMe ? 'Release' : 'Notice & Gift'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
