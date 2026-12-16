import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Globe, Menu, ShoppingBag, User as UserIcon } from 'lucide-react';
import {
  AiSuggestion,
  BudgetCap,
  IdeaCategory,
  KnitStyle,
  Participant,
  PublicProfile,
  StockingIdea,
  UserAccount,
  WishlistItem,
} from './types';
import {
  AccountProfileInput,
  auth,
  createRecipientStocking,
  createStockingIdea,
  createUserAccountWithSelfStocking,
  createWishlistItem,
  deleteRecipientStocking,
  deleteUserAccountAndData,
  deleteWishlistItem,
  fetchUserAccount,
  removeStockingIdea,
  signInWithGoogle,
  signOutUser,
  subscribePublicProfiles,
  subscribePublicWishlists,
  subscribeUserIdeas,
  subscribeUserStockings,
  syncPublicProfile,
  toggleNoticeWishlistItem,
  toggleWishlistGifted,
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
import {
  BoardTab,
  DashboardSheetDrawer,
  MobileSheetSnap,
} from './components/DashboardSheetDrawer';
import { ElfBagDrawer } from './components/ElfBagDrawer';
import { AddSecretIdeaModal } from './components/AddSecretIdeaModal';
import { HolidayLoadingScreen } from './components/HolidayLoadingScreen';
import { AdminSantaPage } from './components/AdminSantaPage';
import { WorldStockingsMap } from './components/WorldStockingsMap';

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [accountLoading, setAccountLoading] = useState(false);
  const [creatingAccount, setCreatingAccount] = useState(false);
  const [account, setAccount] = useState<UserAccount | null>(null);

  const [participants, setParticipants] = useState<Participant[]>([]);
  const [ideas, setIdeas] = useState<StockingIdea[]>([]);
  const [publicProfiles, setPublicProfiles] = useState<PublicProfile[]>([]);
  const [wishlists, setWishlists] = useState<WishlistItem[]>([]);
  const [dataError, setDataError] = useState<Error | null>(null);

  const [selectedId, setSelectedId] = useState<string>('');
  const [focusTrigger, setFocusTrigger] = useState(0);

  const [spoilerShield, setSpoilerShield] = useState(false);
  const [activeTagFilter, setActiveTagFilter] = useState<string | null>(null);
  const [activeBoardTab, setActiveBoardTab] = useState<BoardTab>('all');
  const [stageMode, setStageMode] = useState<'mantel' | 'world-map'>('mantel');
  const [desktopDrawerOpen, setDesktopDrawerOpen] = useState(true);
  const [mobileSnap, setMobileSnap] = useState<MobileSheetSnap>('closed');

  const [elfBagOpen, setElfBagOpen] = useState(false);
  const [secretModalOpen, setSecretModalOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [stockingModalState, setStockingModalState] = useState<{
    open: boolean;
    editing: Participant | null;
  }>({ open: false, editing: null });

  const lastPublicSyncSigRef = useRef<string>('');
  const isAdminRoute =
    typeof window !== 'undefined' &&
    window.location.pathname.replace(/\/+$/, '') === '/admin';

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
        setPublicProfiles([]);
        setWishlists([]);
        setSelectedId('');
        setAccountLoading(false);
        setAuthReady(true);
        return;
      }

      if (isAdminRoute) {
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
  }, [isAdminRoute]);

  // Subscribe to user-owned stockings, ideas, and community wishlists once authenticated AND onboarded
  const uid = firebaseUser?.uid;
  const hasAccount = Boolean(account);

  useEffect(() => {
    if (isAdminRoute || !authReady || !uid || !hasAccount) return;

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

    const unsubPublicProfiles = subscribePublicProfiles(
      (list) => setPublicProfiles(list),
      (err) => setDataError(err)
    );

    const unsubWishlists = subscribePublicWishlists(
      (list) => setWishlists(list),
      (err) => setDataError(err)
    );

    return () => {
      unsubStockings();
      unsubIdeas();
      unsubPublicProfiles();
      unsubWishlists();
    };
  }, [isAdminRoute, authReady, uid, hasAccount]);

  // Keep split-collection publicProfiles/{uid} & publicStockings synchronized
  useEffect(() => {
    if (isAdminRoute || !account || participants.length === 0) return;
    const sig = JSON.stringify({
      uid: account.uid,
      displayName: account.displayName,
      photoUrl: account.photoUrl,
      ageOrVibe: account.ageOrVibe,
      hobbies: account.hobbies,
      budgetCap: account.budgetCap,
      monogram: account.monogram,
      knitStyle: account.knitStyle,
      primaryColor: account.primaryColor,
      accentColor: account.accentColor,
      locationLabel: account.locationLabel || '',
      lat: account.lat ?? null,
      lng: account.lng ?? null,
      participants: participants.map((p) => ({
        id: p.id,
        name: p.name,
        isYou: p.isYou,
        budgetCap: p.budgetCap,
        ageOrVibe: p.ageOrVibe,
        hobbies: p.hobbies,
        monogram: p.monogram,
        knitStyle: p.knitStyle,
        primaryColor: p.primaryColor,
        accentColor: p.accentColor,
        cuffColor: p.cuffColor,
        locationLabel: p.locationLabel || '',
        lat: p.lat ?? null,
        lng: p.lng ?? null,
      })),
    });
    if (lastPublicSyncSigRef.current === sig) return;
    lastPublicSyncSigRef.current = sig;
    void syncPublicProfile(account, participants);
  }, [isAdminRoute, account, participants]);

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
      } else if (code === 'auth/unauthorized-domain') {
        const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
        setAuthError(
          `Sign-in is not yet authorized for "${host}". Add "${host}" under Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else {
        setAuthError(err?.message || 'Unable to sign in with Google right now.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleCreateAccount = async (input: AccountProfileInput) => {
    if (!firebaseUser) return;
    setCreatingAccount(true);
    try {
      const [created] = await Promise.all([
        createUserAccountWithSelfStocking(firebaseUser, input),
        new Promise<void>((resolve) => window.setTimeout(resolve, 1000)),
      ]);
      setAccount(created);
    } finally {
      setCreatingAccount(false);
    }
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

  // Hidden Santa Workshop admin route (/admin) — never linked from user UI
  if (isAdminRoute) {
    return <AdminSantaPage firebaseUser={firebaseUser} />;
  }

  // Loading gate while Auth / Profile resolves or new account initializes
  if (!authReady || accountLoading || creatingAccount) {
    return (
      <HolidayLoadingScreen
        message={
          creatingAccount
            ? 'Creating your stocking account...'
            : 'Warming up your holiday mantel...'
        }
        submessage={
          creatingAccount
            ? 'Stitching your 3D knit stocking and preparing your dashboard'
            : 'Checking your Secret Santa fireplace circle'
        }
      />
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

  const openBoard = (tab: BoardTab = 'all') => {
    setStageMode('mantel');
    setActiveBoardTab(tab);
    setDesktopDrawerOpen(true);
    setMobileSnap('expanded');
  };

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
    locationLabel?: string;
    lat?: number;
    lng?: number;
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
          locationLabel: payload.locationLabel,
          lat: payload.lat,
          lng: payload.lng,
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
                locationLabel: payload.locationLabel,
                lat: payload.lat,
                lng: payload.lng,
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

  return (
    <div className="h-dvh w-full bg-[#131a15] text-[#16241c] flex flex-col overflow-hidden">
      {/* Three-Zone Top Bar */}
      <header className="w-full shrink-0 bg-[#131a15] text-[#faf5eb] border-b border-[#2a392e] px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setStageMode('mantel');
              setDesktopDrawerOpen(false);
              setMobileSnap('closed');
            }}
            className="inline-flex items-center gap-2.5 font-christmas text-2xl font-bold tracking-wide text-[#faf5eb] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <img
              src="/assets/santa-logo.png"
              alt="Secret Santa logo"
              className="w-9 h-9 object-contain shrink-0"
            />
            <span>Secret Santa</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setStageMode('mantel');
              if (typeof window !== 'undefined' && window.innerWidth >= 768) {
                setDesktopDrawerOpen((v) => !v);
              } else {
                setMobileSnap((prev) => (prev === 'closed' ? 'expanded' : 'closed'));
              }
            }}
            aria-label="Toggle Micro-Gifting Board"
            title="Micro-Gifting Board"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer shrink-0 ${
              stageMode === 'mantel' && (desktopDrawerOpen || mobileSnap !== 'closed')
                ? 'bg-[#2a3b30] border-[#e9d8a6]/50 text-[#e9d8a6]'
                : 'bg-[#1f2c23] border-[#324638] text-[#efe9dc] hover:bg-[#2a3b30]'
            }`}
          >
            <Menu className="w-4 h-4" />
            <span className="hidden sm:inline">Menu</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileSnap('closed');
              setStageMode((prev) => (prev === 'world-map' ? 'mantel' : 'world-map'));
            }}
            aria-label="World Stockings Map"
            title="World Stockings Map"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer shrink-0 ${
              stageMode === 'world-map'
                ? 'bg-[#1b4332] border-[#e9d8a6]/60 text-[#e9d8a6]'
                : 'bg-[#1f2c23] border-[#324638] text-[#efe9dc] hover:bg-[#2a3b30]'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span className="hidden sm:inline">World Map</span>
          </button>
        </div>

        {/* Desktop Nav opens Slide Menu directly to section */}
        <nav className="hidden md:flex items-center gap-5 text-sm font-medium text-[#d4cec0]">
          <button
            type="button"
            onClick={() => {
              setStageMode('mantel');
              setDesktopDrawerOpen(false);
            }}
            className={`hover:text-[#faf5eb] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              stageMode === 'mantel' && !desktopDrawerOpen
                ? 'text-[#e9d8a6] underline underline-offset-4'
                : ''
            }`}
          >
            3D Mantel
          </button>
          <button
            type="button"
            onClick={() => openBoard('stocking')}
            className={`hover:text-[#faf5eb] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              stageMode === 'mantel' && desktopDrawerOpen && activeBoardTab === 'stocking'
                ? 'text-[#e9d8a6] underline underline-offset-4'
                : ''
            }`}
          >
            Stocking
          </button>
          <button
            type="button"
            onClick={() => openBoard('vibes')}
            className={`hover:text-[#faf5eb] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              stageMode === 'mantel' && desktopDrawerOpen && activeBoardTab === 'vibes'
                ? 'text-[#e9d8a6] underline underline-offset-4'
                : ''
            }`}
          >
            Vibe Prompts
          </button>
          <button
            type="button"
            onClick={() => openBoard('ai')}
            className={`hover:text-[#faf5eb] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              stageMode === 'mantel' && desktopDrawerOpen && activeBoardTab === 'ai'
                ? 'text-[#e9d8a6] underline underline-offset-4'
                : ''
            }`}
          >
            AI Generator
          </button>
          <button
            type="button"
            onClick={() => openBoard('wishlist')}
            className={`hover:text-[#faf5eb] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              stageMode === 'mantel' && desktopDrawerOpen && activeBoardTab === 'wishlist'
                ? 'text-[#e9d8a6] underline underline-offset-4'
                : ''
            }`}
          >
            Wishlist
          </button>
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

      {/* Interactive Stage: 3D Mantel OR World Stockings Globe */}
      <div className="flex-1 relative min-h-0 overflow-hidden">
        {stageMode === 'world-map' ? (
          <WorldStockingsMap
            account={account}
            participants={participants}
            publicProfiles={publicProfiles}
            wishlists={wishlists}
            onBackToMantel={() => setStageMode('mantel')}
            onFocusStockingInMantel={(participantId) => {
              setStageMode('mantel');
              handleSelectParticipant(participantId);
            }}
            onToggleNotice={async (item) => {
              await toggleNoticeWishlistItem(item, account.uid, account.displayName);
            }}
            onToggleGifted={async (item) => {
              await toggleWishlistGifted(item.id, !item.gifted);
            }}
          />
        ) : (
          <>
            <StockingViewport
              participants={participants}
              ideas={ideas}
              selectedId={selectedParticipant?.id || ''}
              focusTrigger={focusTrigger}
              desktopDrawerOpen={desktopDrawerOpen}
              onOpenBoard={openBoard}
              onSelectParticipant={(id) => {
                setSelectedId(id);
                setActiveTagFilter(null);
              }}
              onUpdateKnitStyle={handleUpdateKnitStyle}
              onUpdateColors={handleUpdateColors}
            />

            <MantelBar
              participants={participants}
              ideas={ideas}
              selectedId={selectedParticipant?.id || ''}
              desktopDrawerOpen={desktopDrawerOpen}
              onSelect={handleSelectParticipant}
              onAddPerson={() => setStockingModalState({ open: true, editing: null })}
            />

            <DashboardSheetDrawer
              account={account}
              selectedParticipant={selectedParticipant}
              ideas={ideas}
              publicProfiles={publicProfiles}
              wishlists={wishlists}
              spoilerShield={spoilerShield}
              activeTagFilter={activeTagFilter}
              activeTab={activeBoardTab}
              onChangeTab={setActiveBoardTab}
              desktopOpen={desktopDrawerOpen}
              onCloseDesktop={() => setDesktopDrawerOpen(false)}
              mobileSnap={mobileSnap}
              onChangeMobileSnap={setMobileSnap}
              onToggleSpoilerShield={() => setSpoilerShield((v) => !v)}
              onFilterByTag={setActiveTagFilter}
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
              onSavePromptAnswer={handleSavePromptAnswer}
              onAddCustomPrompt={handleAddCustomPrompt}
              onAddAiSuggestion={handleAddAiSuggestion}
              onCreateWish={async (input) => {
                await createWishlistItem(account, input);
              }}
              onDeleteWish={async (wishId) => {
                await deleteWishlistItem(wishId);
              }}
              onToggleNotice={async (item) => {
                await toggleNoticeWishlistItem(item, account.uid, account.displayName);
              }}
              onToggleGifted={async (item) => {
                await toggleWishlistGifted(item.id, !item.gifted);
              }}
            />
          </>
        )}
      </div>

      {/* Slide-Over Elf Bag Drawer (Desktop slide / Mobile bottom sheet) */}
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
