import React, { useEffect, useMemo, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import {
  BarChart3,
  Check,
  Eye,
  Gift,
  Globe,
  HeartHandshake,
  Lock,
  LogOut,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  PublicProfile,
  PublicStocking,
  SiteCountryStat,
  SiteDailyStat,
  UserAccount,
  WishlistItem,
} from '../types';
import {
  adminUpdateWishlistNotice,
  fetchVisitorBreakdownOnce,
  signInWithGoogle,
  subscribePublicProfiles,
  subscribePublicStockings,
  subscribePublicWishlists,
} from '../firebase';
import { DEFAULT_CUFF_COLOR } from '../data/defaultData';
import {
  extractCountryFromLocationLabel,
  getCountryFlagEmoji,
} from '../data/worldLocations';
import { InteractiveSnowCanvas } from './InteractiveSnowCanvas';
import { StockingAvatar } from './StockingAvatar';
import { WorldStockingsMap } from './WorldStockingsMap';

const ADMIN_EMAIL = 'masakazuwada09@gmail.com';

interface AdminSantaPageProps {
  firebaseUser: User | null;
}

export const AdminSantaPage: React.FC<AdminSantaPageProps> = ({ firebaseUser }) => {
  const backdropRef = useRef<HTMLDivElement | null>(null);

  // In-memory Bearer session token only (never written to web storage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminUsername, setAdminUsername] = useState<string>('admin');
  const [needsSetup, setNeedsSetup] = useState<boolean | null>(null);

  const [usernameInput, setUsernameInput] = useState('admin');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Santa Workshop Data
  const [profiles, setProfiles] = useState<PublicProfile[]>([]);
  const [publicStockings, setPublicStockings] = useState<PublicStocking[]>([]);
  const [wishlists, setWishlists] = useState<WishlistItem[]>([]);
  const [visitorCount, setVisitorCount] = useState<number>(0);
  const [countryStats, setCountryStats] = useState<SiteCountryStat[]>([]);
  const [dailyStats, setDailyStats] = useState<SiteDailyStat[]>([]);
  const [countryMetric, setCountryMetric] = useState<'visitors' | 'stockings'>('visitors');
  const [hoveredDayIndex, setHoveredDayIndex] = useState<number | null>(null);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'has_wishes' | 'unnoticed'>('all');
  const [busyWishId, setBusyWishId] = useState<string | null>(null);
  const [showSantaGlobe, setShowSantaGlobe] = useState(true);

  const santaNorthPoleAccount: UserAccount = {
    uid: firebaseUser?.uid || 'santa-north-pole',
    email: ADMIN_EMAIL,
    displayName: 'Santa Claus',
    photoUrl: '',
    ageOrVibe: 'North Pole Command',
    hobbies: [],
    budgetCap: 50,
    monogram: 'SC',
    knitStyle: 'fair-isle',
    primaryColor: '#9b2226',
    accentColor: '#e9d8a6',
    cuffColor: '#faf5eb',
    locationLabel: 'Rovaniemi, Finland (Santa Village)',
    lat: 66.5039,
    lng: 25.7294,
  };

  useEffect(() => {
    let active = true;
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setNeedsSetup(Boolean(data?.needsSetup));
        if (data?.defaultUsername) {
          setUsernameInput(String(data.defaultUsername));
        }
      })
      .catch(() => {
        if (!active) return;
        setNeedsSetup(false);
        setAuthError('Unable to reach Santa Workshop auth server.');
      });
    return () => {
      active = false;
    };
  }, []);

  const loadVisitors = async () => {
    try {
      const breakdown = await fetchVisitorBreakdownOnce();
      setVisitorCount(breakdown.total);
      setCountryStats(breakdown.countries);
      setDailyStats(breakdown.daily);
    } catch {
      // Non-fatal fallback
    }
  };

  useEffect(() => {
    if (!adminToken) return;
    setDataLoading(true);
    setDataError(null);

    void loadVisitors();

    const unsubProfiles = subscribePublicProfiles(
      (list) => {
        setProfiles(list);
        setDataLoading(false);
      },
      (err) => {
        setDataError(err.message);
        setDataLoading(false);
      }
    );

    const unsubStockings = subscribePublicStockings(
      (list) => {
        setPublicStockings(list);
      },
      (err) => {
        setDataError(err.message);
      }
    );

    const unsubWishlists = subscribePublicWishlists(
      (list) => {
        setWishlists(list);
      },
      (err) => {
        setDataError(err.message);
      }
    );

    return () => {
      unsubProfiles();
      unsubStockings();
      unsubWishlists();
    };
  }, [adminToken]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: usernameInput.trim(),
          password: passwordInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data?.error === 'SETUP_REQUIRED') {
          setNeedsSetup(true);
        }
        setAuthError(data?.message || 'Invalid Santa credentials.');
        return;
      }
      setAdminUsername(String(data.username || usernameInput));
      setAdminToken(String(data.token));
      setPasswordInput('');
    } catch {
      setAuthError('Unable to verify Santa credentials right now.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (passwordInput.length < 8) {
      setAuthError('Password must be at least 8 characters long.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: usernameInput.trim() || 'admin',
          password: passwordInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data?.message || 'Could not claim Santa admin credentials.');
        return;
      }
      setNeedsSetup(false);
      setAdminUsername(String(data.username || usernameInput));
      setAdminToken(String(data.token));
      setPasswordInput('');
      setConfirmPasswordInput('');
    } catch {
      setAuthError('Failed to save Santa credentials.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSignOutAdmin = () => {
    setAdminToken(null);
    setPasswordInput('');
    setConfirmPasswordInput('');
  };

  const isFirebaseAdmin =
    Boolean(firebaseUser?.emailVerified) &&
    firebaseUser?.email?.toLowerCase() === ADMIN_EMAIL;

  const stockingsByOwner = useMemo(() => {
    const map = new Map<string, PublicStocking[]>();
    publicStockings.forEach((s) => {
      const arr = map.get(s.ownerUid) || [];
      arr.push(s);
      map.set(s.ownerUid, arr);
    });
    return map;
  }, [publicStockings]);

  const stats = useMemo(() => {
    const totalUsers = profiles.length;
    const profileSum = profiles.reduce((sum, p) => sum + Math.max(1, p.stockingCount), 0);
    const totalStockings = Math.max(profileSum, publicStockings.length);
    const personalStockings = totalUsers;
    const recipientStockings = Math.max(0, totalStockings - personalStockings);
    const totalWishes = wishlists.length;
    const noticedWishes = wishlists.filter((w) => Boolean(w.noticedByUid || w.noticedBy)).length;
    const giftedWishes = wishlists.filter((w) => w.gifted).length;
    return {
      totalUsers,
      totalStockings,
      personalStockings,
      recipientStockings,
      totalWishes,
      noticedWishes,
      giftedWishes,
    };
  }, [profiles, publicStockings.length, wishlists]);

  const stockingsByCountry = useMemo<SiteCountryStat[]>(() => {
    const map = new Map<string, SiteCountryStat>();
    profiles.forEach((p) => {
      const ownerSynced = stockingsByOwner.get(p.uid);
      if (ownerSynced && ownerSynced.length > 0) {
        ownerSynced.forEach((s) => {
          const { code, country } = extractCountryFromLocationLabel(
            s.locationLabel || p.locationLabel
          );
          const cur = map.get(code) || { code, country, count: 0 };
          cur.count += 1;
          map.set(code, cur);
        });
      } else {
        const { code, country } = extractCountryFromLocationLabel(p.locationLabel);
        const cur = map.get(code) || { code, country, count: 0 };
        cur.count += Math.max(1, p.stockingCount);
        map.set(code, cur);
      }
    });
    return Array.from(map.values()).sort(
      (a, b) => b.count - a.count || a.country.localeCompare(b.country)
    );
  }, [profiles, stockingsByOwner]);

  const chartDailySeries = useMemo(() => dailyStats.slice(-14), [dailyStats]);

  const activeCountryRows = useMemo(() => {
    if (countryMetric === 'visitors' && countryStats.length > 0) {
      return countryStats;
    }
    if (countryMetric === 'visitors' && countryStats.length === 0) {
      return [];
    }
    return stockingsByCountry;
  }, [countryMetric, countryStats, stockingsByCountry]);

  const wishesByOwner = useMemo(() => {
    const map = new Map<string, WishlistItem[]>();
    wishlists.forEach((w) => {
      const existing = map.get(w.ownerUid) || [];
      existing.push(w);
      map.set(w.ownerUid, existing);
    });
    return map;
  }, [wishlists]);

  const filteredProfiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return profiles.filter((p) => {
      const userWishes = wishesByOwner.get(p.uid) || [];
      const userStockings = stockingsByOwner.get(p.uid) || [];
      if (filterMode === 'has_wishes' && userWishes.length === 0) return false;
      if (
        filterMode === 'unnoticed' &&
        !userWishes.some((w) => !w.noticedByUid && !w.noticedBy && !w.gifted)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        p.displayName.toLowerCase().includes(q) ||
        p.ageOrVibe.toLowerCase().includes(q) ||
        (p.locationLabel || '').toLowerCase().includes(q) ||
        p.hobbies.some((h) => h.toLowerCase().includes(q)) ||
        userWishes.some((w) => w.title.toLowerCase().includes(q)) ||
        userStockings.some(
          (s) =>
            s.name.toLowerCase().includes(q) ||
            s.ageOrVibe.toLowerCase().includes(q) ||
            (s.locationLabel || '').toLowerCase().includes(q) ||
            s.hobbies.some((h) => h.toLowerCase().includes(q))
        )
      );
    });
  }, [profiles, wishesByOwner, stockingsByOwner, searchQuery, filterMode]);

  const handleSantaNoticeToggle = async (item: WishlistItem) => {
    if (!isFirebaseAdmin || !firebaseUser) return;
    setBusyWishId(item.id);
    try {
      const alreadySanta = item.noticedBy === 'Santa Claus';
      await adminUpdateWishlistNotice(
        item.id,
        alreadySanta ? '' : 'Santa Claus',
        alreadySanta ? '' : firebaseUser.uid,
        alreadySanta ? false : item.gifted
      );
    } finally {
      setBusyWishId(null);
    }
  };

  const handleSantaGiftedToggle = async (item: WishlistItem) => {
    if (!isFirebaseAdmin || !firebaseUser) return;
    setBusyWishId(item.id);
    try {
      await adminUpdateWishlistNotice(
        item.id,
        item.noticedBy || 'Santa Claus',
        item.noticedByUid || firebaseUser.uid,
        !item.gifted
      );
    } finally {
      setBusyWishId(null);
    }
  };

  if (!adminToken) {
    return (
      <div
        ref={backdropRef}
        className="min-h-screen w-full bg-[#131a15] text-[#faf5eb] relative overflow-hidden flex items-center justify-center p-6"
      >
        <InteractiveSnowCanvas containerRef={backdropRef} />

        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at center, rgba(27, 67, 50, 0.42) 0%, rgba(19, 26, 21, 0.94) 72%)',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-md bg-[#1a241d]/90 border border-[#2f4234] rounded-2xl p-7 shadow-2xl space-y-6">
          <div className="flex flex-col items-center text-center space-y-2.5">
            <img
              src="/assets/santa-logo.png"
              alt="Santa Command Logo"
              className="w-20 h-20 object-contain drop-shadow-lg"
            />
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#e9d8a6]">
              North Pole Command
            </p>
            <h1 className="font-christmas text-4xl font-bold text-[#faf5eb]">
              {needsSetup ? 'Claim Santa Workshop' : 'Santa Admin Portal'}
            </h1>
            <p className="text-xs text-[#a9baae] leading-relaxed max-w-xs">
              {needsSetup
                ? 'First-run setup: set your Santa admin credentials for this preview session. Configure ADMIN_USERNAME & ADMIN_PASSWORD in environment secrets to persist across deploys.'
                : 'Sign in with your Santa credentials to inspect all users, stockings, photos, and holiday wishlists.'}
            </p>
          </div>

          {needsSetup === null ? (
            <div className="py-6 text-center text-xs text-[#a9baae]">
              Checking sleigh locks...
            </div>
          ) : (
            <form
              onSubmit={needsSetup ? handleSetupSubmit : handleLoginSubmit}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-medium text-[#d4cec0] mb-1.5">
                  Admin Username
                </label>
                <input
                  type="text"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  autoComplete="username"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#111813] border border-[#344a3b] text-sm text-[#faf5eb] focus:outline-none focus:border-[#e9d8a6]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#d4cec0] mb-1.5">
                  {needsSetup ? 'Create Santa Password' : 'Password'}
                </label>
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  autoComplete={needsSetup ? 'new-password' : 'current-password'}
                  required
                  placeholder={needsSetup ? 'Minimum 8 characters' : 'Enter Santa password'}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#111813] border border-[#344a3b] text-sm text-[#faf5eb] focus:outline-none focus:border-[#e9d8a6]"
                />
              </div>

              {needsSetup && (
                <div>
                  <label className="block text-xs font-medium text-[#d4cec0] mb-1.5">
                    Confirm Santa Password
                  </label>
                  <input
                    type="password"
                    value={confirmPasswordInput}
                    onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    autoComplete="new-password"
                    required
                    placeholder="Re-enter password"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#111813] border border-[#344a3b] text-sm text-[#faf5eb] focus:outline-none focus:border-[#e9d8a6]"
                  />
                </div>
              )}

              {authError && (
                <div className="px-3.5 py-2.5 rounded-xl bg-[#7f1d1d]/35 border border-[#b94a4a] text-xs text-[#ffd7d7]">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold bg-[#9b2226] text-[#faf5eb] hover:bg-[#b52a2f] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                <span>
                  {authSubmitting
                    ? 'Unlocking Sleigh...'
                    : needsSetup
                    ? 'Save & Enter Santa Dashboard'
                    : 'Unlock Santa Dashboard'}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f1e7] text-[#16241c] flex flex-col">
      {/* Santa Command Header */}
      <header className="w-full bg-[#131a15] text-[#faf5eb] border-b border-[#2a392e] px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src="/assets/santa-logo.png"
            alt="Santa Workshop"
            className="w-10 h-10 object-contain shrink-0"
          />
          <div className="min-w-0">
            <h1 className="font-christmas text-2xl sm:text-3xl font-bold tracking-wide text-[#faf5eb] leading-none">
              Santa&apos;s Workshop Command
            </h1>
            <p className="text-[11px] text-[#a9baae] mt-0.5 truncate">
              Signed in as {adminUsername} · Sleigh Oversight
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {!isFirebaseAdmin && (
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#1f2c23] border border-[#344a3b] text-[#e9d8a6] hover:bg-[#293a2e] transition-colors cursor-pointer"
              title="Sign in with your Santa Google account to directly notice/mark wishlist items"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Enable Santa Notice Actions</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => void loadVisitors()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#1f2c23] border border-[#344a3b] text-[#efe9dc] hover:bg-[#293a2e] transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleSignOutAdmin}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#9b2226] text-[#faf5eb] hover:bg-[#b52a2f] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Lock Workshop</span>
          </button>
        </div>
      </header>

      <main className="w-full max-w-[1320px] mx-auto px-4 sm:px-8 py-8 space-y-8">
        {dataError && (
          <div className="p-4 rounded-xl bg-[#f3dede] border border-[#d6a3a3] text-xs text-[#7f1d1d]">
            {dataError}
          </div>
        )}

        {/* Santa KPI Summary Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-[#faf6ed] border border-[#ddd2bf] rounded-2xl p-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#7f1d1d]">
              <span>Registered Elves</span>
              <Users className="w-4 h-4" />
            </div>
            <p className="text-3xl font-display font-bold text-[#16241c] font-mono-tabular">
              {stats.totalUsers}
            </p>
            <p className="text-xs text-[#57635a]">Active holiday accounts</p>
          </div>

          <div className="bg-[#faf6ed] border border-[#ddd2bf] rounded-2xl p-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#1b4332]">
              <span>Stockings Hung</span>
              <Sparkles className="w-4 h-4" />
            </div>
            <p className="text-3xl font-display font-bold text-[#16241c] font-mono-tabular">
              {stats.totalStockings}
            </p>
            <p className="text-xs text-[#57635a]">
              {stats.personalStockings} personal · {stats.recipientStockings} circle
            </p>
          </div>

          <div className="bg-[#faf6ed] border border-[#ddd2bf] rounded-2xl p-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#9b2226]">
              <span>Wishlist Wishes</span>
              <Gift className="w-4 h-4" />
            </div>
            <p className="text-3xl font-display font-bold text-[#16241c] font-mono-tabular">
              {stats.totalWishes}
            </p>
            <p className="text-xs text-[#57635a]">Public wishes hung by elves</p>
          </div>

          <div className="bg-[#faf6ed] border border-[#ddd2bf] rounded-2xl p-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#6d4c0d]">
              <span>Noticed &amp; Gifted</span>
              <HeartHandshake className="w-4 h-4" />
            </div>
            <p className="text-3xl font-display font-bold text-[#16241c] font-mono-tabular">
              {stats.noticedWishes}
            </p>
            <p className="text-xs text-[#57635a]">
              {stats.giftedWishes} marked gifted
            </p>
          </div>

          <div className="bg-[#1b4332] border border-[#143326] text-[#faf5eb] rounded-2xl p-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#e9d8a6]">
              <span>Total Visitors</span>
              <Eye className="w-4 h-4" />
            </div>
            <p className="text-3xl font-display font-bold font-mono-tabular">
              {visitorCount.toLocaleString()}
            </p>
            <p className="text-xs text-[#c5d4c9]">Fireplace page visits</p>
          </div>
        </section>

        {/* Visitor & By-Country Analytics Graphs */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Total Visitors & Daily Trend Chart */}
          <div className="lg:col-span-7 bg-[#faf6ed] border border-[#ddd2bf] rounded-2xl p-6 flex flex-col justify-between gap-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-display text-[#16241c] flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-[#1b4332]" />
                  <span>Total Visitors Traffic</span>
                </h2>
                <p className="text-xs text-[#57635a] mt-0.5">
                  Daily unique session visits across the fireplace mantel and onboarding
                </p>
              </div>

              <div className="flex items-center gap-4 text-right">
                {chartDailySeries.length > 0 && (
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[#636f66]">
                      {hoveredDayIndex !== null && chartDailySeries[hoveredDayIndex]
                        ? chartDailySeries[hoveredDayIndex].date
                        : 'Latest Day'}
                    </p>
                    <p className="text-lg font-display font-bold text-[#9b2226] font-mono-tabular">
                      {(hoveredDayIndex !== null && chartDailySeries[hoveredDayIndex]
                        ? chartDailySeries[hoveredDayIndex].count
                        : chartDailySeries[chartDailySeries.length - 1].count
                      ).toLocaleString()}
                    </p>
                  </div>
                )}
                <div className="pl-4 border-l border-[#e3d7c2]">
                  <p className="text-[11px] uppercase tracking-wider text-[#636f66]">
                    Cumulative
                  </p>
                  <p className="text-xl font-display font-bold text-[#1b4332] font-mono-tabular">
                    {visitorCount.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            {chartDailySeries.length === 0 ? (
              <div className="h-52 rounded-xl bg-[#f3ecde] border border-[#e3d7c2] p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-[#57635a]">
                  <span>Cumulative Fireplace Traffic</span>
                  <span className="font-mono-tabular font-semibold text-[#16241c]">
                    {visitorCount.toLocaleString()} total visits
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="h-8 w-full rounded-lg bg-[#e6dcc8] overflow-hidden">
                    <div
                      className="h-full rounded-lg bg-[#1b4332] transition-all duration-500"
                      style={{ width: visitorCount > 0 ? '100%' : '4%' }}
                    />
                  </div>
                  <p className="text-[11px] text-[#636f66]">
                    Daily time-series bars appear automatically as new visitor sessions arrive today and onward.
                  </p>
                </div>
              </div>
            ) : (
              <div className="w-full">
                {(() => {
                  const width = 620;
                  const height = 210;
                  const padLeft = 36;
                  const padRight = 16;
                  const padTop = 16;
                  const padBottom = 30;
                  const plotW = width - padLeft - padRight;
                  const plotH = height - padTop - padBottom;
                  const maxVal = Math.max(
                    4,
                    ...chartDailySeries.map((d) => d.count)
                  );
                  const step = plotW / chartDailySeries.length;
                  const barW = Math.min(36, Math.max(10, step * 0.56));
                  const linePoints = chartDailySeries
                    .map((d, idx) => {
                      const cx = padLeft + idx * step + step / 2;
                      const cy = padTop + plotH - (d.count / maxVal) * plotH;
                      return `${cx.toFixed(1)},${cy.toFixed(1)}`;
                    })
                    .join(' ');

                  const yTicks = [0, Math.round(maxVal / 2), maxVal];

                  return (
                    <svg
                      viewBox={`0 0 ${width} ${height}`}
                      className="w-full h-52 overflow-visible select-none"
                      role="img"
                      aria-label="Daily total visitors chart"
                    >
                      {yTicks.map((tick) => {
                        const y = padTop + plotH - (tick / maxVal) * plotH;
                        return (
                          <g key={tick}>
                            <line
                              x1={padLeft}
                              y1={y}
                              x2={width - padRight}
                              y2={y}
                              stroke="#e2d6c1"
                              strokeDasharray={tick === 0 ? undefined : '3 3'}
                            />
                            <text
                              x={padLeft - 8}
                              y={y + 3}
                              textAnchor="end"
                              fill="#636f66"
                              fontSize="10"
                              fontFamily="JetBrains Mono, monospace"
                            >
                              {tick}
                            </text>
                          </g>
                        );
                      })}

                      {chartDailySeries.length > 1 && (
                        <polyline
                          fill="none"
                          stroke="#d4a338"
                          strokeWidth="2"
                          strokeLinejoin="round"
                          points={linePoints}
                        />
                      )}

                      {chartDailySeries.map((d, idx) => {
                        const cx = padLeft + idx * step + step / 2;
                        const barH = Math.max(4, (d.count / maxVal) * plotH);
                        const bx = cx - barW / 2;
                        const by = padTop + plotH - barH;
                        const isHovered = hoveredDayIndex === idx;
                        const shortLabel = d.date.slice(5);
                        const showLabel =
                          chartDailySeries.length <= 8 ||
                          idx === 0 ||
                          idx === chartDailySeries.length - 1 ||
                          idx % 2 === 0;

                        return (
                          <g
                            key={d.date}
                            className="cursor-pointer"
                            onMouseEnter={() => setHoveredDayIndex(idx)}
                            onMouseLeave={() => setHoveredDayIndex(null)}
                          >
                            <rect
                              x={bx}
                              y={by}
                              width={barW}
                              height={barH}
                              rx={4}
                              fill={isHovered ? '#9b2226' : '#1b4332'}
                            />
                            <circle
                              cx={cx}
                              cy={by}
                              r={isHovered ? 4 : 2.5}
                              fill={isHovered ? '#9b2226' : '#d4a338'}
                            />
                            {showLabel && (
                              <text
                                x={cx}
                                y={height - 8}
                                textAnchor="middle"
                                fill={isHovered ? '#16241c' : '#636f66'}
                                fontSize="10"
                                fontWeight={isHovered ? '700' : '500'}
                                fontFamily="JetBrains Mono, monospace"
                              >
                                {shortLabel}
                              </text>
                            )}
                          </g>
                        );
                      })}
                    </svg>
                  );
                })()}
              </div>
            )}
          </div>

          {/* Right: Visitors & Stockings by Country Chart */}
          <div className="lg:col-span-5 bg-[#faf6ed] border border-[#ddd2bf] rounded-2xl p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-display text-[#16241c] flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-[#9b2226]" />
                  <span>By Country Breakdown</span>
                </h2>
                <p className="text-xs text-[#57635a] mt-0.5">
                  {countryMetric === 'visitors'
                    ? 'Session visits grouped by country'
                    : 'Hung stockings grouped by country'}
                </p>
              </div>

              <div className="inline-flex rounded-xl bg-[#efe7d6] border border-[#ddd0b8] p-1">
                <button
                  type="button"
                  onClick={() => setCountryMetric('visitors')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                    countryMetric === 'visitors'
                      ? 'bg-[#1b4332] text-[#faf5eb]'
                      : 'text-[#4c584f] hover:text-[#16241c]'
                  }`}
                >
                  Visitors
                </button>
                <button
                  type="button"
                  onClick={() => setCountryMetric('stockings')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                    countryMetric === 'stockings'
                      ? 'bg-[#9b2226] text-[#faf5eb]'
                      : 'text-[#4c584f] hover:text-[#16241c]'
                  }`}
                >
                  Stockings
                </button>
              </div>
            </div>

            {activeCountryRows.length === 0 ? (
              <div className="flex-1 min-h-[180px] rounded-xl bg-[#f3ecde] border border-[#e3d7c2] p-5 flex flex-col items-center justify-center text-center gap-2">
                <Globe className="w-6 h-6 text-[#737c73]" />
                <p className="text-xs font-medium text-[#3b473e]">
                  No country traffic logged yet
                </p>
                <p className="text-[11px] text-[#636f66] max-w-xs">
                  Country counts record automatically on new visits. Switch to Stockings to inspect where elves live right now.
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {(() => {
                  const totalSum = Math.max(
                    1,
                    activeCountryRows.reduce((s, r) => s + r.count, 0)
                  );
                  const maxRow = Math.max(1, activeCountryRows[0]?.count || 1);
                  return activeCountryRows.slice(0, 12).map((row) => {
                    const pct = Math.round((row.count / totalSum) * 100);
                    const widthPct = Math.max(6, Math.round((row.count / maxRow) * 100));
                    return (
                      <div key={row.code} className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="flex items-center gap-1.5 font-medium text-[#16241c] truncate">
                            <span aria-hidden="true">{getCountryFlagEmoji(row.code)}</span>
                            <span className="truncate">{row.country}</span>
                            <span className="text-[10px] font-mono-tabular text-[#737c73]">
                              ({row.code})
                            </span>
                          </span>
                          <span className="font-mono-tabular text-[#3b473e] shrink-0">
                            <strong className="text-[#16241c]">
                              {row.count.toLocaleString()}
                            </strong>{' '}
                            <span className="text-[11px] text-[#636f66]">({pct}%)</span>
                          </span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-[#ebe2cf] overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              countryMetric === 'visitors'
                                ? 'bg-[#1b4332]'
                                : 'bg-[#9b2226]'
                            }`}
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            )}
          </div>
        </section>

        {/* Santa's Global Stockings Sleigh Map */}
        <section className="bg-[#faf6ed] border border-[#ddd2bf] rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-display text-[#16241c] flex items-center gap-2">
                <Globe className="w-5 h-5 text-[#9b2226]" />
                <span>Santa&apos;s Global Delivery Globe</span>
              </h2>
              <p className="text-sm text-[#57635a] mt-0.5">
                Every created elf and circle stocking pinned around the world with live counts and wishlists.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowSantaGlobe((v) => !v)}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#efe7d6] border border-[#d6c8b0] text-[#16241c] hover:bg-[#e5dac4] cursor-pointer"
            >
              {showSantaGlobe ? 'Hide World Map' : 'Show World Map'}
            </button>
          </div>

          {showSantaGlobe && (
            <WorldStockingsMap
              compactAdminMode
              account={santaNorthPoleAccount}
              participants={[]}
              publicProfiles={profiles}
              publicStockings={publicStockings}
              wishlists={wishlists}
              onToggleNotice={isFirebaseAdmin ? handleSantaNoticeToggle : undefined}
              onToggleGifted={isFirebaseAdmin ? handleSantaGiftedToggle : undefined}
            />
          )}
        </section>

        {/* Santa's Nice List Directory & Wishlists */}
        <section className="bg-[#faf6ed] border border-[#ddd2bf] rounded-2xl p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#e8dfd0]">
            <div>
              <h2 className="text-2xl font-display text-[#16241c]">
                Santa&apos;s Nice List, Stockings &amp; Wishlists
              </h2>
              <p className="text-sm text-[#57635a] mt-0.5">
                Every registered elf&apos;s photo, stocking knit, budget cap, hobbies, and live wishlist.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#636f66] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search elf, person, city, wish..."
                  className="pl-8 pr-3 py-2 text-xs rounded-xl bg-[#f3ecde] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332] w-60"
                />
              </div>

              <div className="inline-flex rounded-xl bg-[#efe7d6] border border-[#ddd0b8] p-1">
                {(
                  [
                    { id: 'all', label: 'All Elves' },
                    { id: 'has_wishes', label: 'With Wishes' },
                    { id: 'unnoticed', label: 'Needs Santa' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilterMode(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      filterMode === tab.id
                        ? 'bg-[#1b4332] text-[#faf5eb]'
                        : 'text-[#4c584f] hover:text-[#16241c]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {dataLoading ? (
            <div className="py-12 text-center text-sm text-[#57635a]">
              Checking Santa&apos;s parchment ledger...
            </div>
          ) : filteredProfiles.length === 0 ? (
            <div className="py-12 text-center text-sm text-[#57635a]">
              No elves match your current filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {filteredProfiles.map((profile) => {
                const userWishes = wishesByOwner.get(profile.uid) || [];
                const syncedStockings = stockingsByOwner.get(profile.uid) || [];
                const userStockingPersons: PublicStocking[] =
                  syncedStockings.length > 0
                    ? syncedStockings
                    : [
                        {
                          id: `${profile.uid}_self`,
                          ownerUid: profile.uid,
                          stockingId: profile.uid,
                          name: profile.displayName,
                          isYou: true,
                          budgetCap: profile.budgetCap,
                          ageOrVibe: profile.ageOrVibe,
                          hobbies: profile.hobbies,
                          monogram: profile.monogram,
                          knitStyle: profile.knitStyle,
                          primaryColor: profile.primaryColor,
                          accentColor: profile.accentColor,
                          cuffColor: DEFAULT_CUFF_COLOR,
                          locationLabel: profile.locationLabel,
                          lat: profile.lat,
                          lng: profile.lng,
                        },
                      ];
                const totalForUser = Math.max(
                  profile.stockingCount,
                  userStockingPersons.length
                );
                const extraStockings = Math.max(0, totalForUser - 1);

                return (
                  <article
                    key={profile.uid}
                    className="rounded-2xl bg-[#f5efe2] border border-[#dfd2bc] p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-4">
                      {/* Elf Portrait & Stocking Summary */}
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3.5 min-w-0">
                          {profile.photoUrl ? (
                            <img
                              src={profile.photoUrl}
                              alt={profile.displayName}
                              className="w-14 h-14 rounded-2xl object-cover border-2 border-[#d4c6ae] shadow-sm shrink-0"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div
                              className="w-14 h-14 rounded-2xl flex items-center justify-center text-lg font-display font-bold border-2 border-[#d4c6ae] shadow-sm shrink-0"
                              style={{
                                backgroundColor: profile.primaryColor,
                                color: profile.accentColor,
                              }}
                            >
                              {profile.monogram}
                            </div>
                          )}

                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-lg font-display font-semibold text-[#16241c] truncate">
                                {profile.displayName}
                              </h3>
                              <span
                                className="px-2 py-0.5 rounded-md text-[11px] font-bold tracking-wider uppercase border border-[#d6c9b2]"
                                style={{
                                  backgroundColor: profile.primaryColor,
                                  color: profile.accentColor,
                                }}
                              >
                                {profile.monogram}
                              </span>
                            </div>
                            <p className="text-xs text-[#57635a] mt-0.5">
                              {profile.ageOrVibe}
                            </p>
                            {profile.locationLabel && (
                              <p className="text-[11px] text-[#7f1d1d] mt-0.5 flex items-center gap-1 truncate">
                                <MapPin className="w-3 h-3 shrink-0" />
                                <span className="truncate">{profile.locationLabel}</span>
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="inline-block px-2.5 py-1 rounded-lg bg-[#1b4332] text-[#faf5eb] text-xs font-mono-tabular font-semibold">
                            ${profile.budgetCap} cap
                          </span>
                          <p className="text-[11px] text-[#57635a] mt-1 font-mono-tabular">
                            {totalForUser} stocking{totalForUser === 1 ? '' : 's'}
                            {extraStockings > 0 ? ` (+${extraStockings})` : ''}
                          </p>
                        </div>
                      </div>

                      {/* Stocking Persons & Full Stocking Details */}
                      <div className="pt-3 border-t border-[#e2d6c1] space-y-2.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#1b4332]">
                            Stocking Persons &amp; Details ({userStockingPersons.length})
                          </span>
                          {syncedStockings.length === 0 && totalForUser > 1 && (
                            <span className="text-[11px] text-[#636f66]">
                              +{totalForUser - 1} circle pending sync
                            </span>
                          )}
                        </div>

                        <ul className="space-y-2">
                          {userStockingPersons.map((person) => (
                            <li
                              key={person.id}
                              className="p-3 rounded-xl bg-[#faf6ed] border border-[#e3d7c2] flex items-start gap-3"
                            >
                              <StockingAvatar
                                primaryColor={person.primaryColor}
                                accentColor={person.accentColor}
                                cuffColor={person.cuffColor}
                                knitStyle={person.knitStyle}
                                monogram={person.monogram}
                                size={40}
                              />

                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                  <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                                    <span className="text-xs font-semibold text-[#16241c] truncate">
                                      {person.name}
                                    </span>
                                    <span
                                      className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                                        person.isYou
                                          ? 'bg-[#1b4332] text-[#faf5eb]'
                                          : 'bg-[#ebe2cf] text-[#3b473e]'
                                      }`}
                                    >
                                      {person.isYou ? 'Owner' : 'Circle Person'}
                                    </span>
                                  </div>

                                  <span className="text-[11px] font-mono-tabular font-semibold text-[#1b4332] shrink-0">
                                    ${person.budgetCap} cap
                                  </span>
                                </div>

                                <p className="text-[11px] text-[#3b473e]">
                                  {person.ageOrVibe}
                                </p>

                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#57635a]">
                                  <span className="inline-flex items-center gap-1 capitalize">
                                    <span
                                      className="w-2.5 h-2.5 rounded-sm border border-black/15"
                                      style={{ backgroundColor: person.primaryColor }}
                                      title={`Primary ${person.primaryColor}`}
                                    />
                                    <span
                                      className="w-2.5 h-2.5 rounded-sm border border-black/15"
                                      style={{ backgroundColor: person.accentColor }}
                                      title={`Accent ${person.accentColor}`}
                                    />
                                    <span
                                      className="w-2.5 h-2.5 rounded-sm border border-black/15"
                                      style={{ backgroundColor: person.cuffColor }}
                                      title={`Cuff ${person.cuffColor}`}
                                    />
                                    <span>{person.knitStyle} knit</span>
                                  </span>

                                  <span className="font-mono-tabular">
                                    Monogram: {person.monogram}
                                  </span>

                                  {person.locationLabel && (
                                    <span className="inline-flex items-center gap-1 truncate">
                                      <MapPin className="w-3 h-3 text-[#9b2226] shrink-0" />
                                      <span className="truncate">{person.locationLabel}</span>
                                    </span>
                                  )}
                                </div>

                                {person.hobbies.length > 0 && (
                                  <p className="text-[11px] text-[#57635a]">
                                    Hobbies: {person.hobbies.join(' · ')}
                                  </p>
                                )}
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Elf's Public Wishlist */}
                      <div className="pt-3 border-t border-[#e2d6c1] space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#7f1d1d]">
                            Holiday Wishlist ({userWishes.length})
                          </span>
                        </div>

                        {userWishes.length === 0 ? (
                          <p className="text-xs italic text-[#737c73]">
                            No wishes posted yet.
                          </p>
                        ) : (
                          <ul className="space-y-2">
                            {userWishes.map((wish) => (
                              <li
                                key={wish.id}
                                className="p-3 rounded-xl bg-[#faf6ed] border border-[#e3d7c2] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                              >
                                <div className="min-w-0 space-y-0.5">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-xs font-semibold text-[#16241c]">
                                      {wish.title}
                                    </span>
                                    <span className="text-[11px] font-mono-tabular font-semibold text-[#1b4332]">
                                      ${wish.estimatedPrice}
                                    </span>
                                    <span className="text-[11px] text-[#636f66]">
                                      · {wish.category}
                                    </span>
                                  </div>
                                  {wish.note && (
                                    <p className="text-[11px] text-[#57635a] truncate">
                                      {wish.note}
                                    </p>
                                  )}
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                  {wish.gifted ? (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#1b4332] text-[#faf5eb] text-[11px] font-semibold">
                                      <Check className="w-3 h-3" />
                                      Gifted{wish.noticedBy ? ` · ${wish.noticedBy}` : ''}
                                    </span>
                                  ) : wish.noticedBy ? (
                                    <span className="px-2 py-0.5 rounded-md bg-[#f4e4c1] text-[#6d4c0d] text-[11px] font-semibold">
                                      Noticed: {wish.noticedBy}
                                    </span>
                                  ) : (
                                    <span className="px-2 py-0.5 rounded-md bg-[#efe7d6] text-[#636f66] text-[11px]">
                                      Unnoticed
                                    </span>
                                  )}

                                  {isFirebaseAdmin && (
                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        disabled={busyWishId === wish.id}
                                        onClick={() => void handleSantaNoticeToggle(wish)}
                                        className="px-2 py-1 rounded-md text-[11px] font-semibold bg-[#9b2226] text-[#faf5eb] hover:bg-[#7f1d1d] cursor-pointer"
                                      >
                                        {wish.noticedBy === 'Santa Claus'
                                          ? 'Clear Santa'
                                          : 'Santa Notice'}
                                      </button>
                                      <button
                                        type="button"
                                        disabled={busyWishId === wish.id}
                                        onClick={() => void handleSantaGiftedToggle(wish)}
                                        className="px-2 py-1 rounded-md text-[11px] font-semibold bg-[#1b4332] text-[#faf5eb] hover:bg-[#143326] cursor-pointer"
                                      >
                                        {wish.gifted ? 'Ungift' : 'Gift ✓'}
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
