import React, { useState } from 'react';
import { LogOut, Trash2, UserCheck, X } from 'lucide-react';
import { BUDGET_PRESETS, BudgetCap, KnitStyle, UserAccount } from '../types';
import { KNIT_STYLES, KNIT_SWATCHES } from '../data/defaultData';
import {
  applyDeterministicJitter,
  resolveDefaultLocationForBrowser,
  WORLD_CITY_PRESETS,
} from '../data/worldLocations';
import { StockingAvatar } from './StockingAvatar';
import { AccountProfileInput } from '../firebase';

interface AccountModalProps {
  mode: 'onboarding' | 'manage';
  email: string;
  photoUrl: string;
  initialProfile?: UserAccount | null;
  defaultDisplayName?: string;
  onSave: (input: AccountProfileInput) => Promise<void>;
  onDeleteAccount?: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onClose?: () => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  mode,
  email,
  photoUrl,
  initialProfile,
  defaultDisplayName = '',
  onSave,
  onDeleteAccount,
  onSignOut,
  onClose,
}) => {
  const startName = initialProfile?.displayName || defaultDisplayName || '';
  const [displayName, setDisplayName] = useState(startName);
  const [ageOrVibe, setAgeOrVibe] = useState(
    initialProfile?.ageOrVibe || 'Cozy Holiday Giver'
  );
  const [hobby1, setHobby1] = useState(initialProfile?.hobbies[0] || '');
  const [hobby2, setHobby2] = useState(initialProfile?.hobbies[1] || '');
  const [hobby3, setHobby3] = useState(initialProfile?.hobbies[2] || '');
  const [budgetCap, setBudgetCap] = useState<BudgetCap>(
    initialProfile?.budgetCap || 15
  );
  const [customBudgetInput, setCustomBudgetInput] = useState<string>(
    String(initialProfile?.budgetCap || 15)
  );
  const [monogram, setMonogram] = useState(
    initialProfile?.monogram || startName.slice(0, 1).toUpperCase() || 'E'
  );
  const [knitStyle, setKnitStyle] = useState<KnitStyle>(
    initialProfile?.knitStyle || 'fair-isle'
  );
  const [primaryColor, setPrimaryColor] = useState(
    initialProfile?.primaryColor || KNIT_SWATCHES[0].primary
  );
  const [accentColor, setAccentColor] = useState(
    initialProfile?.accentColor || KNIT_SWATCHES[0].accent
  );
  const [defaultLoc] = useState(() =>
    resolveDefaultLocationForBrowser(initialProfile?.uid || email || 'elf')
  );
  const [locationLabel, setLocationLabel] = useState(
    initialProfile?.locationLabel || defaultLoc.locationLabel
  );
  const [lat, setLat] = useState<number>(initialProfile?.lat ?? defaultLoc.lat);
  const [lng, setLng] = useState<number>(initialProfile?.lng ?? defaultLoc.lng);

  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      setErrorMsg('Please enter your display name.');
      return;
    }
    setSaving(true);
    setErrorMsg(null);
    try {
      await onSave({
        displayName: displayName.trim(),
        ageOrVibe: ageOrVibe.trim() || 'Cozy Holiday Giver',
        hobbies: [hobby1, hobby2, hobby3].map((h) => h.trim()).filter(Boolean),
        budgetCap,
        monogram: (monogram.trim() || displayName.trim().slice(0, 1) || 'E')
          .toUpperCase()
          .slice(0, 2),
        knitStyle,
        primaryColor,
        accentColor,
        locationLabel,
        lat,
        lng,
      });
      if (mode === 'manage' && onClose) {
        onClose();
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to save your account right now.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!onDeleteAccount) return;
    setDeleting(true);
    setErrorMsg(null);
    try {
      await onDeleteAccount();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to delete account.');
      setDeleting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-modal-title"
      className={
        mode === 'onboarding'
          ? 'min-h-screen bg-[#131a15] flex items-center justify-center p-4 sm:p-6'
          : 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto'
      }
    >
      <div className="w-full max-w-xl rounded-2xl bg-[#faf6ed] border border-[#d6c8b0] p-6 sm:p-7 shadow-2xl text-[#16241c] my-auto">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#e8dfd0]">
          <div className="flex items-center gap-3.5 min-w-0">
            <StockingAvatar
              primaryColor={primaryColor}
              accentColor={accentColor}
              cuffColor="#faf5eb"
              knitStyle={knitStyle}
              monogram={monogram || displayName.slice(0, 1) || 'E'}
              size={48}
            />
            <div className="min-w-0">
              <h2
                id="account-modal-title"
                className="text-2xl font-display text-[#16241c] truncate"
              >
                {mode === 'onboarding'
                  ? 'Create Your Stocking Account'
                  : 'My Stocking Account'}
              </h2>
              <p className="text-xs text-[#57635a] truncate mt-0.5">
                Signed in with Google · {email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {mode === 'onboarding' ? (
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#526056] hover:text-[#9b2226] hover:bg-[#ede4d3] transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Switch Account</span>
              </button>
            ) : (
              onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close account modal"
                  className="p-1.5 rounded-lg text-[#5d6960] hover:text-[#16241c] hover:bg-[#ede4d3] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )
            )}
          </div>
        </div>

        {photoUrl && (
          <div className="mt-4 flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-[#f3ecde] border border-[#e3d7c2]">
            <img
              src={photoUrl}
              alt={displayName || 'Google profile'}
              className="w-9 h-9 rounded-full object-cover border border-[#cbbba0]"
              referrerPolicy="no-referrer"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#16241c] truncate">
                {displayName || 'Holiday Elf'}
              </p>
              <p className="text-[11px] text-[#5c685f] truncate">{email}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#3b473e] mb-1">
                Display Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => {
                  const val = e.target.value;
                  setDisplayName(val);
                  if (mode === 'onboarding' && val.trim()) {
                    setMonogram(val.trim().slice(0, 1).toUpperCase());
                  }
                }}
                placeholder="e.g., Alex"
                maxLength={60}
                className="w-full px-3 py-2 text-sm rounded-lg bg-[#f5efe2] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
                required
                autoFocus
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3b473e] mb-1">
                Monogram (1-2)
              </label>
              <input
                type="text"
                value={monogram}
                onChange={(e) => setMonogram(e.target.value.toUpperCase().slice(0, 2))}
                maxLength={2}
                placeholder="A"
                className="w-full px-3 py-2 text-sm font-mono-tabular uppercase rounded-lg bg-[#f5efe2] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#3b473e] mb-1">
              Your Age &amp; Cozy Vibe
            </label>
            <input
              type="text"
              value={ageOrVibe}
              onChange={(e) => setAgeOrVibe(e.target.value)}
              maxLength={120}
              placeholder="e.g., Cozy Minimalist & Tea Enthusiast"
              className="w-full px-3 py-2 text-sm rounded-lg bg-[#f5efe2] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#3b473e] mb-1">
              City / Region (World Stockings Map)
            </label>
            <select
              value={locationLabel}
              onChange={(e) => {
                const val = e.target.value;
                setLocationLabel(val);
                const preset = WORLD_CITY_PRESETS.find((c) => c.label === val);
                if (preset) {
                  const jittered = applyDeterministicJitter(
                    preset.lat,
                    preset.lng,
                    initialProfile?.uid || email || 'elf'
                  );
                  setLat(jittered.lat);
                  setLng(jittered.lng);
                } else {
                  setLat(defaultLoc.lat);
                  setLng(defaultLoc.lng);
                }
              }}
              className="w-full px-3 py-2 text-sm rounded-lg bg-[#f5efe2] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
            >
              {!WORLD_CITY_PRESETS.some((c) => c.label === locationLabel) && (
                <option value={locationLabel}>{locationLabel}</option>
              )}
              {WORLD_CITY_PRESETS.map((city) => (
                <option key={city.label} value={city.label}>
                  {city.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-medium text-[#3b473e] mb-1.5">
              Hobbies (up to 3 — used for your AI gift matches)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                value={hobby1}
                onChange={(e) => setHobby1(e.target.value)}
                maxLength={60}
                placeholder="Hobby 1"
                className="px-3 py-2 text-sm rounded-lg bg-[#f5efe2] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
              />
              <input
                type="text"
                value={hobby2}
                onChange={(e) => setHobby2(e.target.value)}
                maxLength={60}
                placeholder="Hobby 2"
                className="px-3 py-2 text-sm rounded-lg bg-[#f5efe2] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
              />
              <input
                type="text"
                value={hobby3}
                onChange={(e) => setHobby3(e.target.value)}
                maxLength={60}
                placeholder="Hobby 3"
                className="px-3 py-2 text-sm rounded-lg bg-[#f5efe2] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-xs font-medium text-[#3b473e] mb-1.5">
                Target Budget per Stuffer
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {BUDGET_PRESETS.map((cap) => (
                  <button
                    key={cap}
                    type="button"
                    onClick={() => {
                      setBudgetCap(cap);
                      setCustomBudgetInput(String(cap));
                    }}
                    className={`py-2 rounded-lg text-xs font-mono-tabular font-semibold border transition-colors cursor-pointer ${
                      budgetCap === cap
                        ? 'bg-[#1b4332] text-[#faf5eb] border-[#1b4332]'
                        : 'bg-[#f5efe2] text-[#16241c] border-[#d6c9b2] hover:bg-[#ebe1ce]'
                    }`}
                  >
                    ${cap}
                  </button>
                ))}
              </div>
              <div className="mt-2 relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono-tabular font-semibold text-[#6e7971]">
                  $
                </span>
                <input
                  type="number"
                  min={1}
                  max={500}
                  step="1"
                  inputMode="decimal"
                  value={customBudgetInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setCustomBudgetInput(raw);
                    const num = Number(raw);
                    if (Number.isFinite(num) && num >= 1 && num <= 500) {
                      setBudgetCap(Math.round(num * 100) / 100);
                    }
                  }}
                  placeholder="Custom amount ($1–$500)"
                  className="w-full pl-6 pr-3 py-1.5 text-xs font-mono-tabular font-semibold rounded-lg bg-[#f5efe2] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-[#3b473e] mb-1.5">
                Stocking Yarn Palette
              </span>
              <div className="flex items-center gap-2.5 pt-1">
                {KNIT_SWATCHES.map((sw) => {
                  const active = primaryColor === sw.primary;
                  return (
                    <button
                      key={sw.label}
                      type="button"
                      title={sw.label}
                      onClick={() => {
                        setPrimaryColor(sw.primary);
                        setAccentColor(sw.accent);
                      }}
                      className={`w-8 h-8 rounded-lg border-2 transition-transform cursor-pointer ${
                        active
                          ? 'border-[#16241c] scale-110'
                          : 'border-[#d6c8b0] hover:scale-105'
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

          <div>
            <span className="block text-xs font-medium text-[#3b473e] mb-1.5">
              3D Knit Pattern
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {KNIT_STYLES.map((st) => (
                <button
                  key={st.value}
                  type="button"
                  onClick={() => setKnitStyle(st.value)}
                  className={`py-2 px-3 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    knitStyle === st.value
                      ? 'bg-[#1b4332] text-[#faf5eb] border-[#1b4332]'
                      : 'bg-[#f5efe2] text-[#16241c] border-[#d6c9b2] hover:bg-[#ebe1ce]'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-[#fae8e8] border border-[#e2b4b4] text-xs text-[#7f1d1d]">
              {errorMsg}
            </div>
          )}

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#e8dfd0]">
            {mode === 'manage' ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void onSignOut()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#efe7d6] text-[#2c382f] hover:bg-[#e5dac4] transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>

                {onDeleteAccount && !confirmDelete && (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-[#9b2226] hover:bg-[#fae8e8] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Account</span>
                  </button>
                )}
              </div>
            ) : (
              <span className="text-xs text-[#5c685f]">
                You can add family &amp; friends next.
              </span>
            )}

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#9b2226] text-[#faf5eb] hover:bg-[#7f1d1d] disabled:opacity-60 transition-colors cursor-pointer ml-auto"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>
                {saving
                  ? 'Saving...'
                  : mode === 'onboarding'
                  ? 'Create Account & Enter Mantel'
                  : 'Save Account Changes'}
              </span>
            </button>
          </div>
        </form>

        {/* Inline Account Deletion Confirmation */}
        {mode === 'manage' && confirmDelete && (
          <div className="mt-4 p-4 rounded-xl bg-[#fae8e8] border border-[#dfb4b4] space-y-3">
            <p className="text-xs font-semibold text-[#7f1d1d]">
              Delete your account and all stockings?
            </p>
            <p className="text-xs text-[#5f2222] leading-relaxed">
              This permanently removes your profile, custom stockings, vibe prompts, and gift lists, and signs you out.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                disabled={deleting}
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-[#3b473e] hover:bg-[#eedada] cursor-pointer"
              >
                Keep Account
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmDelete()}
                disabled={deleting}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#9b2226] text-white hover:bg-[#7f1d1d] disabled:opacity-60 cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Confirm Delete Account'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
