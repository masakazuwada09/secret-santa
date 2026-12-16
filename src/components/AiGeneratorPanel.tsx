import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  ExternalLink,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { AiSuggestion, BUDGET_PRESETS, BudgetCap, Participant } from '../types';
import { getCuratedFallbackSuggestions } from '../data/fallbackSuggestions';

interface AiGeneratorPanelProps {
  participant: Participant;
  onAddSuggestionToStocking: (
    recipientId: string,
    suggestion: AiSuggestion
  ) => void;
  compact?: boolean;
}

export const AiGeneratorPanel: React.FC<AiGeneratorPanelProps> = ({
  participant,
  onAddSuggestionToStocking,
  compact = false,
}) => {
  const [ageOrVibe, setAgeOrVibe] = useState(participant.ageOrVibe);
  const [maxBudget, setMaxBudget] = useState<BudgetCap>(participant.budgetCap);
  const [customBudgetInput, setCustomBudgetInput] = useState<string>(
    String(participant.budgetCap)
  );
  const [hobby1, setHobby1] = useState(participant.hobbies[0] || '');
  const [hobby2, setHobby2] = useState(participant.hobbies[1] || '');
  const [hobby3, setHobby3] = useState(participant.hobbies[2] || '');

  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<AiSuggestion[]>([]);
  const [usedFallback, setUsedFallback] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [addedTitles, setAddedTitles] = useState<Record<string, boolean>>({});

  // Sync defaults when selected recipient changes
  useEffect(() => {
    setAgeOrVibe(participant.ageOrVibe);
    setMaxBudget(participant.budgetCap);
    setCustomBudgetInput(String(participant.budgetCap));
    setHobby1(participant.hobbies[0] || '');
    setHobby2(participant.hobbies[1] || '');
    setHobby3(participant.hobbies[2] || '');
    setSuggestions([]);
    setUsedFallback(false);
    setErrorMsg(null);
    setAddedTitles({});
  }, [participant]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setUsedFallback(false);
    setAddedTitles({});

    const hobbies = [hobby1, hobby2, hobby3].map((h) => h.trim()).filter(Boolean);

    try {
      const response = await fetch('/api/gemini/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientName: participant.name,
          ageOrVibe,
          maxBudget,
          hobbies,
          promptAnswers: participant.vibePrompts.map((vp) => ({
            prompt: vp.prompt,
            answer: vp.answer,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 503 && data?.missingKey) {
          // Graceful fallback suggestion set while prompting for API key in Secrets
          setUsedFallback(true);
          setSuggestions(
            getCuratedFallbackSuggestions(participant.name, maxBudget, hobbies)
          );
          setErrorMsg(
            'Gemini API key is not configured yet in Settings > Secrets. Showing curated budget-matched fallback ideas below so you can keep matching.'
          );
          return;
        }
        throw new Error(data?.message || 'Unable to reach Gemini right now.');
      }

      if (Array.isArray(data.suggestions) && data.suggestions.length > 0) {
        setSuggestions(data.suggestions);
      } else {
        throw new Error('No suggestions returned. Try adjusting hobbies.');
      }
    } catch (err: any) {
      setErrorMsg(
        err?.message || 'Error generating suggestions. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = (item: AiSuggestion) => {
    onAddSuggestionToStocking(participant.id, item);
    setAddedTitles((prev) => ({ ...prev, [item.title]: true }));
  };

  return (
    <section
      id="ai-generator"
      className={`bg-[#faf6ed] border border-[#ddd2bf] rounded-2xl ${
        compact ? 'p-4 sm:p-5' : 'p-6'
      }`}
    >
      <div className="pb-4 border-b border-[#e8dfd0]">
        <h2 className="text-2xl font-display text-[#16241c]">
          AI Stuffer Generator
        </h2>
        <p className="text-sm text-[#57635a] mt-1">
          Tailor {participant.name}&apos;s hobbies and max budget for 5 non-cliché micro-gift matches.
        </p>
      </div>

      <form onSubmit={handleGenerate} className="mt-4 space-y-4">
        <div>
          <label className="block text-xs font-medium text-[#3b473e] mb-1">
            Age &amp; Vibe
          </label>
          <input
            type="text"
            value={ageOrVibe}
            onChange={(e) => setAgeOrVibe(e.target.value)}
            placeholder="e.g., Late 20s · Cozy Indie Baker"
            className="w-full px-3 py-2 text-sm rounded-lg bg-[#f5efe2] border border-[#d6c9b2] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
          />
        </div>

        <div>
          <span className="block text-xs font-medium text-[#3b473e] mb-1.5">
            Max Budget per Stuffer
          </span>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
            {BUDGET_PRESETS.map((cap) => {
              const active = maxBudget === cap;
              return (
                <button
                  key={cap}
                  type="button"
                  onClick={() => {
                    setMaxBudget(cap);
                    setCustomBudgetInput(String(cap));
                  }}
                  className={`py-2 px-3 rounded-lg text-sm font-mono-tabular font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1b4332] text-[#faf5eb] border-[#1b4332]'
                      : 'bg-[#f5efe2] text-[#16241c] border-[#d6c9b2] hover:bg-[#ebe1ce]'
                  }`}
                >
                  ${cap}
                </button>
              );
            })}
            <div className="relative">
              <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-xs font-mono-tabular font-semibold text-[#6e7971]">
                $
              </span>
              <input
                type="number"
                min={1}
                max={500}
                step="1"
                inputMode="decimal"
                aria-label="Custom max budget amount"
                value={customBudgetInput}
                onChange={(e) => {
                  const raw = e.target.value;
                  setCustomBudgetInput(raw);
                  const num = Number(raw);
                  if (Number.isFinite(num) && num >= 1 && num <= 500) {
                    setMaxBudget(Math.round(num * 100) / 100);
                  }
                }}
                placeholder="Any"
                className="w-full h-full pl-5 pr-2 py-2 text-sm font-mono-tabular font-semibold rounded-lg bg-[#f5efe2] border border-[#d6c9b2] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
              />
            </div>
          </div>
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
              placeholder="Hobby 1"
              className="px-3 py-2 text-sm rounded-lg bg-[#f5efe2] border border-[#d6c9b2] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
            />
            <input
              type="text"
              value={hobby2}
              onChange={(e) => setHobby2(e.target.value)}
              placeholder="Hobby 2"
              className="px-3 py-2 text-sm rounded-lg bg-[#f5efe2] border border-[#d6c9b2] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
            />
            <input
              type="text"
              value={hobby3}
              onChange={(e) => setHobby3(e.target.value)}
              placeholder="Hobby 3"
              className="px-3 py-2 text-sm rounded-lg bg-[#f5efe2] border border-[#d6c9b2] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#9b2226] text-[#faf5eb] hover:bg-[#7f1d1d] disabled:opacity-60 transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>
            {loading
              ? `Matching stuffers for ${participant.name}...`
              : `Generate 5 Ideas Under $${maxBudget}`}
          </span>
        </button>
      </form>

      {errorMsg && (
        <div
          className={`mt-4 p-3.5 rounded-xl border text-xs leading-relaxed flex items-start gap-2.5 ${
            usedFallback
              ? 'bg-[#f4ebd8] border-[#d4af37] text-[#594316]'
              : 'bg-[#fae8e8] border-[#e2b4b4] text-[#7f1d1d]'
          }`}
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {suggestions.length > 0 && (
        <div className="mt-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-[#5d6960]">
            <span>
              {usedFallback ? 'Curated Fallback Matches' : 'Gemini Suggestions'}
            </span>
            <span className="font-mono-tabular">Strictly &le; ${maxBudget}</span>
          </div>

          {suggestions.map((item, idx) => {
            const isAdded = Boolean(addedTitles[item.title]);
            const shopUrl = `https://www.google.com/search?tbm=shop&q=${encodeURIComponent(
              item.searchQuery || item.title
            )}`;

            return (
              <div
                key={`${item.title}-${idx}`}
                className="p-4 rounded-xl bg-[#f5efe2] border border-[#e0d5c1]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-[#16241c]">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#5d6960] mt-0.5">
                      {item.category} ·{' '}
                      <span className="font-mono-tabular font-semibold text-[#1b4332]">
                        ${item.estimatedPrice.toFixed(2)}
                      </span>
                    </p>
                  </div>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[#334036]">
                  {item.whyItFits}
                </p>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <a
                    href={shopUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#ece3d1] text-[#2c382f] hover:bg-[#e1d5be] transition-colors whitespace-nowrap"
                  >
                    <span>Shop Search</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>

                  <button
                    type="button"
                    onClick={() => handleAdd(item)}
                    disabled={isAdded}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      isAdded
                        ? 'bg-[#1b4332] text-[#faf5eb]'
                        : 'bg-[#16241c] text-[#faf5eb] hover:bg-[#2a3f32]'
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Added to Stocking</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add to Stocking</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
