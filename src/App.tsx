import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Eye, EyeOff, ShoppingBag, User as UserIcon, UserPlus } from 'lucide-react';
import {
  AiSuggestion,
  BUDGET_PRESETS,
  BudgetCap,
  IdeaCategory,
  KnitStyle,
  Participant,
  StockingIdea,
  UserAccount,
} from './types';
import {
  AccountProfileInput,
  auth,
  createRecipientStocking,
  createStockingIdea,
  createUserAccountWithSelfStocking,
  deleteRecipientStocking,
  deleteUserAccountAndData,
  fetchUserAccount,
  removeStockingIdea,
  signInWithGoogle,
  signOutUser,
  subscribeUserIdeas,
  subscribeUserStockings,
  updateIdeaStatus,
  updateStockingProfile,
  updateStockingPrompts,
  updateUserAccountProfile,
} from './firebase';
import { LandingPage } from './components/LandingPage';
import { AccountOnboardingStepper } from './components/AccountOnboardingStepper';
import { AccountModal } from './components/AccountModal';
import { StockingFormModal } from './components/StockingFormModal';
import { MantelBar } from './components/MantelBar';
import { StockingViewport } from './components/StockingViewport';
import { VibePromptsPanel } from './components/VibePromptsPanel';
import { AiGeneratorPanel } from './components/AiGeneratorPanel';
import { ElfBagDrawer } from './components/ElfBagDrawer';
import { AddSecretIdeaModal } from './components/AddSecretIdeaModal';

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [accountLoading, setAccountLoading] = useState(false);
  const [account, setAccount] = useState<UserAccount | null>(null);

  const [participants, setParticipants] = useState<Participant[]>([]);
  const [ideas, setIdeas] = useState<StockingIdea[]>([]);
  const [dataError, setDataError] = useState<Error | null>(null);

  const [selectedId, setSelectedId] = useState<string>('');
  const [focusTrigger, setFocusTrigger] = useState(0);

  const [spoilerShield, setSpoilerShield] = useState(false);
  const [activeTagFilter, setActiveTagFilter] = useState<string | null>(null);
  const [toolbarBudgetDraft, setToolbarBudgetDraft] = useState<string>('15');
  const [elfBagOpen, setElfBagOpen] = useState(false);
  const [secretModalOpen, setSecretModalOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [stockingModalState, setStockingModalState] = useState<{
    open: boolean;
    editing: Participant | null;
  }>({ open: false, editing: null });

  const workspaceRef = useRef<HTMLDivElement | null>(null);

  // Throw Firestore listener errors cleanly to ErrorBoundary
  if (dataError) {
    throw dataError;
  }

  // Subscribe to Firebase Authentication state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setAccount(null);
        setParticipants([]);
        setIdeas([]);
        setSelectedId('');
        setAccountLoading(false);
        setAuthReady(true);
        return;
      }

      setAccountLoading(true);
      try {
        const profile = await fetchUserAccount(user.uid);
        setAccount(profile);
      } catch (err) {
        setDataError(err as Error);
      } finally {
        setAccountLoading(false);
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, []);

  // Subscribe to user-owned stockings & ideas once authenticated AND onboarded
  const uid = firebaseUser?.uid;
  const hasAccount = Boolean(account);

  useEffect(() => {
    if (!authReady || !uid || !hasAccount) return;

    const unsubStockings = subscribeUserStockings(
      uid,
      (list) => {
        setParticipants(list);
        setSelectedId((prev) => {
          if (prev && list.some((p) => p.id === prev)) return prev;
          return list[0]?.id || '';
        });
      },
      (err) => setDataError(err)
    );

    const unsubIdeas = subscribeUserIdeas(
      uid,
      (list) => setIdeas(list),
      (err) => setDataError(err)
    );

    return () => {
      unsubStockings();
      unsubIdeas();
    };
  }, [authReady, uid, hasAccount]);

  useEffect(() => {
    const active = participants.find((p) => p.id === selectedId) || participants[0];
    if (active) {
      setToolbarBudgetDraft(String(active.budgetCap));
    }
  }, [selectedId, participants]);

  const handleGoogleGetStarted = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Google sign-in popup was closed before completing. Click Get Started whenever you are ready.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Your browser blocked the Google sign-in popup. Please allow popups for this site and try again.');
      } else {
        setAuthError(err?.message || 'Unable to sign in with Google right now.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleCreateAccount = async (input: AccountProfileInput) => {
    if (!firebaseUser) return;
    const created = await createUserAccountWithSelfStocking(firebaseUser, input);
    setAccount(created);
  };

  const handleUpdateAccount = async (input: AccountProfileInput) => {
    if (!firebaseUser || !account) return;
    const selfStocking = participants.find((p) => p.isYou);
    const updatedFields = await updateUserAccountProfile(
      firebaseUser.uid,
      input,
      selfStocking?.id
    );
    setAccount({ ...account, ...updatedFields });
  };

  const handleDeleteAccount = async () => {
    if (!firebaseUser) return;
    await deleteUserAccountAndData(firebaseUser.uid);
    setAccountModalOpen(false);
    setAccount(null);
    setParticipants([]);
    setIdeas([]);
    setSelectedId('');
  };

  const handleSignOut = async () => {
    setAccountModalOpen(false);
    await signOutUser();
  };

  // Loading gate while Auth / Profile resolves
  if (!authReady || accountLoading) {
    return (
      <div className="min-h-screen bg-[#131a15] text-[#faf5eb] flex flex-col items-center justify-center p-6 text-center space-y-3">
        <p className="text-2xl font-display">Secret Santa Stocking</p>
        <p className="text-xs text-[#cbb88b]">Warming up your holiday mantel...</p>
      </div>
    );
  }

  // Landing Page first before proceeding
  if (!firebaseUser) {
    return (
      <LandingPage
        signingIn={signingIn}
        authError={authError}
        onGetStarted={() => void handleGoogleGetStarted()}
      />
    );
  }

  // Full-page question stepper for account creation after Google login
  if (!account) {
    return (
      <AccountOnboardingStepper
        email={firebaseUser.email || ''}
        photoUrl={firebaseUser.photoURL || ''}
        defaultDisplayName={firebaseUser.displayName || ''}
        onSave={handleCreateAccount}
        onSignOut={handleSignOut}
      />
    );
  }

  const selectedParticipant =
    participants.find((p) => p.id === selectedId) || participants[0] || null;

  const myClaimedCount = ideas.filter((i) => i.claimedBy === 'You').length;

  const handleSelectParticipant = (id: string) => {
    setSelectedId(id);
    setActiveTagFilter(null);
    setFocusTrigger((n) => n + 1);
  };

  const handleUpdateKnitStyle = (participantId: string, knitStyle: KnitStyle) => {
    if (!uid) return;
    void updateStockingProfile(uid, participantId, { knitStyle });
  };

  const handleUpdateColors = (
    participantId: string,
    primaryColor: string,
    accentColor: string
  ) => {
    if (!uid) return;
    void updateStockingProfile(uid, participantId, { primaryColor, accentColor });
  };

  const handleUpdateBudgetCap = (participantId: string, budgetCap: BudgetCap) => {
    if (!uid) return;
    void updateStockingProfile(uid, participantId, { budgetCap });
  };

  const handleSavePromptAnswer = (
    participantId: string,
    promptId: string,
    newAnswer: string
  ) => {
    if (!uid) return;
    const target = participants.find((p) => p.id === participantId);
    if (!target) return;
    const nextPrompts = target.vibePrompts.map((vp) =>
      vp.id === promptId ? { ...vp, answer: newAnswer } : vp
    );
    void updateStockingPrompts(uid, participantId, nextPrompts);
  };

  const handleAddCustomPrompt = (
    participantId: string,
    prompt: string,
    answer: string
  ) => {
    if (!uid) return;
    const target = participants.find((p) => p.id === participantId);
    if (!target) return;
    const nextPrompts = [
      ...target.vibePrompts,
      {
        id: `custom-${Date.now()}`,
        prompt,
        answer,
        isCustom: true,
      },
    ];
    void updateStockingPrompts(uid, participantId, nextPrompts);
  };

  const handleToggleClaim = (ideaId: string) => {
    if (!uid) return;
    const target = ideas.find((i) => i.id === ideaId);
    if (!target || target.claimedBy === 'Another Elf') return;
    if (target.claimedBy === 'You') {
      void updateIdeaStatus(uid, ideaId, null, false);
    } else {
      void updateIdeaStatus(uid, ideaId, 'You', target.bought);
    }
  };

  const handleToggleBought = (ideaId: string) => {
    if (!uid) return;
    const target = ideas.find((i) => i.id === ideaId);
    if (!target) return;
    void updateIdeaStatus(uid, ideaId, target.claimedBy, !target.bought);
  };

  const handleDeleteIdea = (ideaId: string) => {
    if (!uid) return;
    void removeStockingIdea(uid, ideaId);
  };

  const handleAddSecretIdea = (payload: {
    title: string;
    estimatedPrice: number;
    category: IdeaCategory;
    vibeTag: string;
    secretNote?: string;
    claimImmediately: boolean;
  }) => {
    if (!uid || !selectedParticipant) return;
    void createStockingIdea(uid, {
      recipientId: selectedParticipant.id,
      title: payload.title,
      estimatedPrice: payload.estimatedPrice,
      category: payload.category,
      vibeTag: payload.vibeTag,
      addedBy: account.displayName,
      isSecretIdea: true,
      secretNote: payload.secretNote,
      claimedBy: payload.claimImmediately ? 'You' : null,
      searchQuery: payload.title,
    });
  };

  const handleAddAiSuggestion = (
    recipientId: string,
    suggestion: AiSuggestion
  ) => {
    if (!uid) return;
    void createStockingIdea(uid, {
      recipientId,
      title: suggestion.title,
      estimatedPrice: suggestion.estimatedPrice,
      category: suggestion.category,
      vibeTag: suggestion.whyItFits,
      addedBy: 'AI Matcher',
      isSecretIdea: false,
      claimedBy: null,
      searchQuery: suggestion.searchQuery,
    });
  };

  const handleSaveStockingModal = async (payload: {
    name: string;
    ageOrVibe: string;
    hobbies: string[];
    budgetCap: BudgetCap;
    monogram: string;
    knitStyle: KnitStyle;
    primaryColor: string;
    accentColor: string;
  }) => {
    if (!uid) return;
    if (stockingModalState.editing) {
      await updateStockingProfile(uid, stockingModalState.editing.id, payload);
      if (stockingModalState.editing.isYou) {
        await updateUserAccountProfile(uid, {
          displayName: payload.name,
          ageOrVibe: payload.ageOrVibe,
          hobbies: payload.hobbies.slice(0, 3),
          budgetCap: payload.budgetCap,
          monogram: payload.monogram,
          knitStyle: payload.knitStyle,
          primaryColor: payload.primaryColor,
          accentColor: payload.accentColor,
        });
        setAccount((prev) =>
          prev
            ? {
                ...prev,
                displayName: payload.name,
                ageOrVibe: payload.ageOrVibe,
                hobbies: payload.hobbies.slice(0, 3),
                budgetCap: payload.budgetCap,
                monogram: payload.monogram,
                knitStyle: payload.knitStyle,
                primaryColor: payload.primaryColor,
                accentColor: payload.accentColor,
              }
            : prev
        );
      }
    } else {
      const newId = await createRecipientStocking(uid, {
        ...payload,
        isYou: false,
      });
      setSelectedId(newId);
      setFocusTrigger((n) => n + 1);
    }
  };

  const handleDeleteStockingModal = async () => {
    if (!uid || !stockingModalState.editing) return;
    const targetId = stockingModalState.editing.id;
    const relatedIds = ideas
      .filter((i) => i.recipientId === targetId)
      .map((i) => i.id);
    await deleteRecipientStocking(uid, targetId, relatedIds);
  };

  const jumpToWorkspace = () => {
    workspaceRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#f6f1e7] text-[#16241c] flex flex-col">
      {/* Three-Zone Top Bar */}
      <header className="w-full bg-[#131a15] text-[#faf5eb] border-b border-[#2a392e] px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
        <a
          href="#mantel-stage"
          className="inline-flex items-center gap-2.5 font-christmas text-2xl font-bold tracking-wide text-[#faf5eb] whitespace-nowrap shrink-0"
        >
          <img
            src="/assets/santa-logo.png"
            alt="Secret Santa logo"
            className="w-10 h-10 object-contain shrink-0"
          />
          <span>Secret Santa</span>
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#d4cec0]">
          <a
            href="#mantel-stage"
            className="hover:text-[#faf5eb] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            3D Mantel
          </a>
          <a
            href="#vibe-prompts"
            className="hover:text-[#faf5eb] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Vibe Prompts
          </a>
          <a
            href="#ai-generator"
            className="hover:text-[#faf5eb] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            AI Generator
          </a>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setAccountModalOpen(true)}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#1f2c23] border border-[#324638] text-[#efe9dc] hover:bg-[#2a3b30] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {account.photoUrl ? (
              <img
                src={account.photoUrl}
                alt={account.displayName}
                className="w-4 h-4 rounded-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <UserIcon className="w-3.5 h-3.5 text-[#e9d8a6]" />
            )}
            <span className="hidden sm:inline max-w-[120px] truncate">
              {account.displayName}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setElfBagOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#9b2226] text-[#faf5eb] hover:bg-[#b52a2f] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>My Elf Bag</span>
            <span className="font-mono-tabular">({myClaimedCount})</span>
          </button>
        </div>
      </header>

      {/* Horizontal Stocking Mantel Switcher */}
      <MantelBar
        participants={participants}
        ideas={ideas}
        selectedId={selectedParticipant?.id || ''}
        onSelect={handleSelectParticipant}
        onAddPerson={() => setStockingModalState({ open: true, editing: null })}
      />

      {/* Interactive 3D Three.js Mantel & Procedural Knit Stockings */}
      <StockingViewport
        participants={participants}
        ideas={ideas}
        selectedId={selectedParticipant?.id || ''}
        focusTrigger={focusTrigger}
        spoilerShield={spoilerShield}
        activeTagFilter={activeTagFilter}
        onToggleSpoilerShield={() => setSpoilerShield((v) => !v)}
        onClearTagFilter={() => setActiveTagFilter(null)}
        onToggleClaim={handleToggleClaim}
        onDeleteIdea={handleDeleteIdea}
        onOpenAddSecretModal={() => setSecretModalOpen(true)}
        onOpenAddPersonModal={() =>
          setStockingModalState({ open: true, editing: null })
        }
        onOpenEditStockingModal={(p) =>
          setStockingModalState({ open: true, editing: p })
        }
        onUpdateBudgetCap={handleUpdateBudgetCap}
        onSelectParticipant={(id) => {
          setSelectedId(id);
          setActiveTagFilter(null);
        }}
        onUpdateKnitStyle={handleUpdateKnitStyle}
        onUpdateColors={handleUpdateColors}
        onJumpToWorkspace={jumpToWorkspace}
      />

      {/* Main Cozy Editorial Organizer Workspace */}
      <main
        ref={workspaceRef}
        className="w-full max-w-[1320px] mx-auto px-4 sm:px-8 py-10 space-y-8"
      >
        {!selectedParticipant ? (
          <div className="bg-[#faf6ed] border border-[#ddd2bf] rounded-2xl p-10 text-center space-y-4">
            <h1 className="text-3xl font-display text-[#16241c]">
              Your Mantel Is Ready
            </h1>
            <p className="text-sm text-[#57635a] max-w-md mx-auto leading-relaxed">
              Add your first friend, partner, or family member to unlock vibe prompts, secret elf ideas, and AI stuffer matching.
            </p>
            <button
              type="button"
              onClick={() => setStockingModalState({ open: true, editing: null })}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#9b2226] text-[#faf5eb] hover:bg-[#7f1d1d] transition-colors cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add First Person</span>
            </button>
          </div>
        ) : (
          <>
            {/* Workspace Toolbar */}
            <div className="bg-[#faf6ed] border border-[#ddd2bf] rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <p className="text-xs font-medium text-[#7f1d1d]">
                  Currently Viewing Stocking · {selectedParticipant.ageOrVibe}
                </p>
                <h1 className="text-3xl font-display text-[#16241c] mt-1">
                  {selectedParticipant.name}&apos;s Micro-Gifting Board
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Budget Cap Quick Selector + Custom Input */}
                <div className="flex items-center gap-1 p-1 rounded-xl bg-[#efe7d6] border border-[#ddd0b8]">
                  {BUDGET_PRESETS.map((cap) => (
                    <button
                      key={cap}
                      type="button"
                      onClick={() =>
                        handleUpdateBudgetCap(selectedParticipant.id, cap)
                      }
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-mono-tabular font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        selectedParticipant.budgetCap === cap
                          ? 'bg-[#1b4332] text-[#faf5eb]'
                          : 'text-[#4c584f] hover:text-[#16241c]'
                      }`}
                    >
                      ${cap}
                    </button>
                  ))}
                  <div className="flex items-center pl-1.5 pr-1 border-l border-[#d4c6ae] ml-0.5">
                    <span className="text-xs font-mono-tabular font-semibold text-[#5d6960]">
                      $
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={500}
                      step="1"
                      inputMode="decimal"
                      aria-label="Custom budget amount"
                      value={toolbarBudgetDraft}
                      onChange={(e) => setToolbarBudgetDraft(e.target.value)}
                      onBlur={() => {
                        const parsed = Number(toolbarBudgetDraft);
                        if (
                          !Number.isFinite(parsed) ||
                          parsed < 1 ||
                          parsed > 500
                        ) {
                          setToolbarBudgetDraft(
                            String(selectedParticipant.budgetCap)
                          );
                          return;
                        }
                        const rounded = Math.round(parsed * 100) / 100;
                        if (rounded !== selectedParticipant.budgetCap) {
                          handleUpdateBudgetCap(selectedParticipant.id, rounded);
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.currentTarget.blur();
                        }
                      }}
                      className="w-12 px-1 py-1 bg-transparent text-xs font-mono-tabular font-semibold text-[#16241c] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Recipient View / Spoiler Shield Toggle */}
                <button
                  type="button"
                  onClick={() => setSpoilerShield((v) => !v)}
                  disabled={selectedParticipant.isYou}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                    spoilerShield || selectedParticipant.isYou
                      ? 'bg-[#1b4332] text-[#faf5eb] border-[#1b4332]'
                      : 'bg-[#f5efe2] text-[#16241c] border-[#cfc2ab] hover:bg-[#ebe2cf]'
                  } ${selectedParticipant.isYou ? 'cursor-default' : 'cursor-pointer'}`}
                  title="Mask claimed items and secret elf notes"
                >
                  {spoilerShield || selectedParticipant.isYou ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {selectedParticipant.isYou
                      ? 'Spoiler Shield: Auto-On'
                      : spoilerShield
                      ? 'Recipient View: On'
                      : 'Recipient View: Off'}
                  </span>
                </button>

                {/* Add Another Person */}
                <button
                  type="button"
                  onClick={() =>
                    setStockingModalState({ open: true, editing: null })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#16241c] bg-[#f5efe2] border border-[#ddd0b8] hover:bg-[#ebe2cf] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Add Person</span>
                </button>
              </div>
            </div>

            {/* Two-Column Organizer Grid: Vibe Prompts + AI Generator */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7">
                <VibePromptsPanel
                  participant={selectedParticipant}
                  activeTagFilter={activeTagFilter}
                  onFilterByTag={setActiveTagFilter}
                  onSavePromptAnswer={handleSavePromptAnswer}
                  onAddCustomPrompt={handleAddCustomPrompt}
                />
              </div>

              <div className="lg:col-span-5">
                <AiGeneratorPanel
                  participant={selectedParticipant}
                  onAddSuggestionToStocking={handleAddAiSuggestion}
                />
              </div>
            </div>
          </>
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="mt-auto border-t border-[#e3d9c5] bg-[#f1eadc] px-6 py-6 text-center text-xs text-[#636f66]">
        Secret Santa Stocking Stuffer Matcher · Thoughtful micro-gifts under $5, $10, $15, or $20
      </footer>

      {/* Slide-Over Elf Bag Drawer */}
      <ElfBagDrawer
        open={elfBagOpen}
        onClose={() => setElfBagOpen(false)}
        participants={participants}
        ideas={ideas}
        onToggleBought={handleToggleBought}
        onUnclaim={handleToggleClaim}
      />

      {/* Add Secret Idea Modal */}
      {secretModalOpen && selectedParticipant && (
        <AddSecretIdeaModal
          participant={selectedParticipant}
          onClose={() => setSecretModalOpen(false)}
          onSave={handleAddSecretIdea}
        />
      )}

      {/* Add / Edit Stocking Modal */}
      {stockingModalState.open && (
        <StockingFormModal
          existingParticipant={stockingModalState.editing}
          onClose={() => setStockingModalState({ open: false, editing: null })}
          onSave={handleSaveStockingModal}
          onDelete={
            stockingModalState.editing && !stockingModalState.editing.isYou
              ? handleDeleteStockingModal
              : undefined
          }
        />
      )}

      {/* Account Management Modal (Read / Update / Delete) */}
      {accountModalOpen && (
        <AccountModal
          mode="manage"
          email={account.email}
          photoUrl={account.photoUrl}
          initialProfile={account}
          onSave={handleUpdateAccount}
          onDeleteAccount={handleDeleteAccount}
          onSignOut={handleSignOut}
          onClose={() => setAccountModalOpen(false)}
        />
      )}
    </div>
  );
}
