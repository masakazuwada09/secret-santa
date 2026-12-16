import React, { useState } from 'react';
import { Trash2, UserPlus, X } from 'lucide-react';
import { BUDGET_PRESETS, BudgetCap, KnitStyle, Participant } from '../types';
import { KNIT_STYLES, KNIT_SWATCHES } from '../data/defaultData';
import {
  applyDeterministicJitter,
  resolveDefaultLocationForBrowser,
  WORLD_CITY_PRESETS,
} from '../data/worldLocations';
import { StockingAvatar } from './StockingAvatar';

interface StockingFormModalProps {
  existingParticipant?: Participant | null;
  onClose: () => void;
  onSave: (payload: {
    name: string;
    ageOrVibe: string;
    hobbies: string[];
    budgetCap: BudgetCap;
    monogram: string;
    knitStyle: KnitStyle;
    primaryColor: string;
    accentColor: string;
    locationLabel?: string;
    lat?: number;
    lng?: number;
  }) => Promise<void>;
  onDelete?: () => Promise<void>;
}

export const StockingFormModal: React.FC<StockingFormModalProps> = ({
  existingParticipant,
  onClose,
  onSave,
  onDelete,
}) => {
  const isEditing = Boolean(existingParticipant);
  const [name, setName] = useState(existingParticipant?.name || '');
  const [ageOrVibe, setAgeOrVibe] = useState(
    existingParticipant?.ageOrVibe || ''
  );
  const [hobby1, setHobby1] = useState(existingParticipant?.hobbies[0] || '');
  const [hobby2, setHobby2] = useState(existingParticipant?.hobbies[1] || '');
  const [hobby3, setHobby3] = useState(existingParticipant?.hobbies[2] || '');
  const [budgetCap, setBudgetCap] = useState<BudgetCap>(
    existingParticipant?.budgetCap || 15
  );
  const [customBudgetInput, setCustomBudgetInput] = useState<string>(
    String(existingParticipant?.budgetCap || 15)
  );
  const [monogram, setMonogram] = useState(
    existingParticipant?.monogram || ''
  );
  const [knitStyle, setKnitStyle] = useState<KnitStyle>(
    existingParticipant?.knitStyle || 'cable'
  );
  const [primaryColor, setPrimaryColor] = useState(
    existingParticipant?.primaryColor || KNIT_SWATCHES[1].primary
  );
  const [accentColor, setAccentColor] = useState(
    existingParticipant?.accentColor || KNIT_SWATCHES[1].accent
  );
  const [defaultLoc] = useState(() =>
    resolveDefaultLocationForBrowser(existingParticipant?.id || 'stocking')
  );
  const [locationLabel, setLocationLabel] = useState(
    existingParticipant?.locationLabel || defaultLoc.locationLabel
  );
  const [lat, setLat] = useState<number>(existingParticipant?.lat ?? defaultLoc.lat);
  const [lng, setLng] = useState<number>(existingParticipant?.lng ?? defaultLoc.lng);

  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Please enter a recipient name.');
      return;
    }
    setSaving(true);
    setErrorMsg(null);
    try {
      await onSave({
        name: name.trim(),
        ageOrVibe: ageOrVibe.trim() || 'Thoughtful Holiday Recipient',
        hobbies: [hobby1, hobby2, hobby3].map((h) => h.trim()).filter(Boolean),
        budgetCap,
        monogram: (monogram.trim() || name.trim().slice(0, 1) || 'S')
          .toUpperCase()
          .slice(0, 2),
        knitStyle,
        primaryColor,
        accentColor,
        locationLabel,
        lat,
        lng,
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to save stocking.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!onDelete) return;
    setDeleting(true);
    setErrorMsg(null);
    try {
      await onDelete();
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to delete stocking.');
      setDeleting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="stocking-form-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto"
    >
      <div className="w-full max-w-lg rounded-2xl bg-[#faf6ed] border border-[#d6c8b0] p-6 shadow-2xl text-[#16241c] my-auto">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#e8dfd0]">
          <div className="flex items-center gap-3">
            <StockingAvatar
              primaryColor={primaryColor}
              accentColor={accentColor}
              cuffColor="#faf5eb"
              knitStyle={knitStyle}
              monogram={monogram || name.slice(0, 1) || 'S'}
              size={44}
            />
            <div>
              <h2
                id="stocking-form-modal-title"
                className="text-xl font-display text-[#16241c]"
              >
                {isEditing
                  ? `Edit ${existingParticipant?.name}'s Stocking`
                  : 'Hang a New Stocking'}
              </h2>
              <p className="text-xs text-[#57635a] mt-0.5">
                Customize their knit pattern, hobbies, and micro-gift budget cap.
              </p>
            </div>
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
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#3b473e] mb-1">
                Recipient Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  const val = e.target.value;
                  setName(val);
                  if (!isEditing && val.trim()) {
                    setMonogram(val.trim().slice(0, 1).toUpperCase());
                  }
                }}
                maxLength={60}
                placeholder="e.g., Maya, Mom, Sam"
                className="w-full px-3 py-2 text-sm rounded-lg bg-[#f5efe2] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
                required
                autoFocus
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3b473e] mb-1">
                Monogram
              </label>
              <input
                type="text"
                value={monogram}
                onChange={(e) => setMonogram(e.target.value.toUpperCase().slice(0, 2))}
                maxLength={2}
                placeholder="M"
                className="w-full px-3 py-2 text-sm font-mono-tabular uppercase rounded-lg bg-[#f5efe2] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#3b473e] mb-1">
              Age &amp; Vibe
            </label>
            <input
              type="text"
              value={ageOrVibe}
              onChange={(e) => setAgeOrVibe(e.target.value)}
              maxLength={120}
              placeholder="e.g., Late 20s · Cozy Indie Baker"
              className="w-full px-3 py-2 text-sm rounded-lg bg-[#f5efe2] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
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
                    existingParticipant?.id || name || 'recipient'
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
              Hobbies (up to 3)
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
                Budget Cap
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
                Yarn Colors
              </span>
              <div className="flex items-center gap-2 pt-1">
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
                      className={`w-7 h-7 rounded-lg border-2 transition-transform cursor-pointer ${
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
              Knit Pattern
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

          <div className="pt-2 flex items-center justify-between gap-2 border-t border-[#e8dfd0]">
            {isEditing && onDelete && !existingParticipant?.isYou && !confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#9b2226] hover:bg-[#fae8e8] transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove Stocking</span>
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-xs font-medium text-[#526056] hover:text-[#16241c] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold bg-[#9b2226] text-[#faf5eb] hover:bg-[#7f1d1d] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>
                  {saving
                    ? 'Saving...'
                    : isEditing
                    ? 'Save Stocking'
                    : 'Hang Stocking'}
                </span>
              </button>
            </div>
          </div>
        </form>

        {confirmDelete && (
          <div className="mt-4 p-3.5 rounded-xl bg-[#fae8e8] border border-[#dfb4b4] flex items-center justify-between gap-3">
            <span className="text-xs text-[#7f1d1d] font-medium">
              Remove {existingParticipant?.name} and their ideas?
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-3 py-1 rounded-md text-xs text-[#3b473e] hover:bg-[#eedada] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleDelete()}
                disabled={deleting}
                className="px-3 py-1 rounded-md text-xs font-semibold bg-[#9b2226] text-white hover:bg-[#7f1d1d] cursor-pointer"
              >
                {deleting ? 'Removing...' : 'Confirm'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
