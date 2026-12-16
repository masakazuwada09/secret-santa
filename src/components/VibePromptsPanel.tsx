import React, { useState } from 'react';
import { Plus, Check, Edit3, Search } from 'lucide-react';
import { Participant, VibePromptAnswer } from '../types';

interface VibePromptsPanelProps {
  participant: Participant;
  activeTagFilter: string | null;
  onFilterByTag: (tag: string | null) => void;
  onSavePromptAnswer: (participantId: string, promptId: string, newAnswer: string) => void;
  onAddCustomPrompt: (participantId: string, prompt: string, answer: string) => void;
  compact?: boolean;
}

export const VibePromptsPanel: React.FC<VibePromptsPanelProps> = ({
  participant,
  activeTagFilter,
  onFilterByTag,
  onSavePromptAnswer,
  onAddCustomPrompt,
  compact = false,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftAnswer, setDraftAnswer] = useState('');

  const [showAddForm, setShowAddForm] = useState(false);
  const [customPrompt, setCustomPrompt] = useState('');
  const [customAnswer, setCustomAnswer] = useState('');

  const startEdit = (item: VibePromptAnswer) => {
    setEditingId(item.id);
    setDraftAnswer(item.answer);
  };

  const commitEdit = (promptId: string) => {
    onSavePromptAnswer(participant.id, promptId, draftAnswer.trim());
    setEditingId(null);
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customPrompt.trim() || !customAnswer.trim()) return;
    onAddCustomPrompt(participant.id, customPrompt.trim(), customAnswer.trim());
    setCustomPrompt('');
    setCustomAnswer('');
    setShowAddForm(false);
  };

  return (
    <section
      id="vibe-prompts"
      className={`bg-[#faf6ed] border border-[#ddd2bf] rounded-2xl ${
        compact ? 'p-4 sm:p-5' : 'p-6'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#e8dfd0]">
        <div>
          <h2 className="text-2xl font-display text-[#16241c]">
            Vibe &amp; Category Prompts
          </h2>
          <p className="text-sm text-[#57635a] mt-1">
            {participant.ageOrVibe} · Hobbies:{' '}
            {participant.hobbies.length > 0
              ? participant.hobbies.join(', ')
              : 'Add hobbies via Edit Stocking'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1b4332] text-[#faf5eb] hover:bg-[#143326] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{showAddForm ? 'Close Form' : 'Add Custom Vibe'}</span>
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAddCustom}
          className="mt-4 p-4 rounded-xl bg-[#f3ecde] border border-[#dcd0bc] space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#3b473e] mb-1">
                Prompt Question
              </label>
              <input
                type="text"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                maxLength={120}
                placeholder="e.g., Afternoon tea ritual"
                className="w-full px-3 py-2 text-sm rounded-lg bg-[#faf6ed] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#3b473e] mb-1">
                {participant.name}&apos;s Vibe Answer
              </label>
              <input
                type="text"
                value={customAnswer}
                onChange={(e) => setCustomAnswer(e.target.value)}
                maxLength={240}
                placeholder="e.g., Roasted hojicha or honey spoons"
                className="w-full px-3 py-2 text-sm rounded-lg bg-[#faf6ed] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
                required
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-[#526056] hover:text-[#16241c] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#9b2226] text-[#faf5eb] hover:bg-[#7f1d1d] transition-colors cursor-pointer"
            >
              Save Vibe Answer
            </button>
          </div>
        </form>
      )}

      <div
        className={`mt-4 grid gap-3 ${
          compact ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2 gap-3.5'
        }`}
      >
        {participant.vibePrompts.map((vp) => {
          const isEditing = editingId === vp.id;
          const isFiltered = activeTagFilter === vp.prompt;

          return (
            <div
              key={vp.id}
              className={`rounded-xl border p-4 transition-colors ${
                isFiltered
                  ? 'bg-[#f4ebd8] border-[#9b2226]'
                  : 'bg-[#f5efe2] border-[#e2d7c4]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-semibold text-[#7f1d1d]">
                  {vp.prompt}
                </p>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onFilterByTag(isFiltered ? null : vp.prompt)}
                    title="Filter matching stocking ideas"
                    className={`p-1 rounded-md text-xs transition-colors cursor-pointer ${
                      isFiltered
                        ? 'bg-[#9b2226] text-white'
                        : 'text-[#5c685f] hover:text-[#16241c]'
                    }`}
                  >
                    <Search className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      isEditing ? commitEdit(vp.id) : startEdit(vp)
                    }
                    title={isEditing ? 'Save answer' : 'Edit answer'}
                    className="p-1 rounded-md text-[#5c685f] hover:text-[#16241c] transition-colors cursor-pointer"
                  >
                    {isEditing ? (
                      <Check className="w-3.5 h-3.5 text-[#1b4332]" />
                    ) : (
                      <Edit3 className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {isEditing ? (
                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={draftAnswer}
                    onChange={(e) => setDraftAnswer(e.target.value)}
                    maxLength={240}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitEdit(vp.id);
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                    placeholder="Add a favorite or clue..."
                    className="flex-1 px-2.5 py-1.5 text-sm rounded-lg bg-[#faf6ed] border border-[#1b4332] text-[#16241c] focus:outline-none"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => commitEdit(vp.id)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1b4332] text-white cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              ) : vp.answer ? (
                <p className="mt-1.5 text-[15px] leading-snug text-[#16241c] font-medium">
                  {vp.answer}
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => startEdit(vp)}
                  className="mt-1.5 text-left text-sm italic text-[#737c73] hover:text-[#1b4332] cursor-pointer"
                >
                  Tap to add {participant.name}&apos;s answer...
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
