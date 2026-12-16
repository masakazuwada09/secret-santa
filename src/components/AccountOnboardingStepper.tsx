import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Camera,
  Candy,
  Check,
  Coffee,
  Dices,
  Disc3,
  Flame,
  Gamepad2,
  Leaf,
  LogOut,
  PenTool,
  Plus,
  Puzzle,
  Sparkles,
  Sprout,
  Tent,
  Utensils,
  X,
} from 'lucide-react';
import { BUDGET_PRESETS, BudgetCap, KnitStyle } from '../types';
import { KNIT_STYLES, KNIT_SWATCHES } from '../data/defaultData';
import {
  applyDeterministicJitter,
  resolveDefaultLocationForBrowser,
  WORLD_CITY_PRESETS,
} from '../data/worldLocations';
import { AccountProfileInput } from '../firebase';
import {
  createLandingStockingScene,
  LandingStockingSceneController,
} from '../three/landingStockingScene';

interface AccountOnboardingStepperProps {
  email: string;
  photoUrl: string;
  defaultDisplayName?: string;
  onSave: (input: AccountProfileInput) => Promise<void>;
  onSignOut: () => Promise<void>;
}

const STEPS = [
  { id: 1, short: 'Identity', label: 'Name & Monogram' },
  { id: 2, short: 'Gender', label: 'Gender' },
  { id: 3, short: 'Vibe', label: 'Age & Cozy Vibe' },
  { id: 4, short: 'Hobbies', label: 'Hobbies' },
  { id: 5, short: 'Budget', label: 'Budget Cap' },
  { id: 6, short: 'Stocking', label: 'Knit & Yarn' },
] as const;

type GenderOptionId = 'woman' | 'man' | 'non-binary' | 'unspecified';

const GenderIcon: React.FC<{ id: GenderOptionId; className?: string }> = ({
  id,
  className = 'w-4 h-4',
}) => {
  if (id === 'woman') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <circle cx="12" cy="9" r="5" />
        <path d="M12 14v7" />
        <path d="M9 18h6" />
      </svg>
    );
  }
  if (id === 'man') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <circle cx="10" cy="14" r="5" />
        <path d="M13.5 10.5L19 5" />
        <path d="M14.5 5H19v4.5" />
      </svg>
    );
  }
  if (id === 'non-binary') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <circle cx="12" cy="14" r="4.5" />
        <path d="M12 9.5V3.5" />
        <path d="M9.5 6h5" />
        <path d="M9 3.5l6 5" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="7" />
      <path d="M9 12h6" />
    </svg>
  );
};

const GENDER_OPTIONS: ReadonlyArray<{ id: GenderOptionId; label: string }> = [
  { id: 'woman', label: 'Woman' },
  { id: 'man', label: 'Man' },
  { id: 'non-binary', label: 'Non-binary' },
  { id: 'unspecified', label: 'Prefer not to say' },
];

interface VibePresetCard {
  id: string;
  value: string;
  title: string;
  subtitle: string;
  image: string;
}

const VIBE_PRESETS: ReadonlyArray<VibePresetCard> = [
  {
    id: 'tea-minimalist',
    value: 'Cozy Minimalist & Tea Enthusiast',
    title: 'Cozy Minimalist & Tea',
    subtitle: '20s–30s · Matcha, linen & quiet mornings',
    image: '/src/assets/images/vibe_tea_minimalist_1797314940147.jpg',
  },
  {
    id: 'coffee-tinkerer',
    value: 'Analog Tinkerer & Coffee Lover',
    title: 'Analog Tinkerer & Coffee',
    subtitle: '25–45 · Pour-over, brass tools & film',
    image: '/src/assets/images/vibe_coffee_tinkerer_1797314939779.jpg',
  },
  {
    id: 'baker-vinyl',
    value: 'Indie Baker & Vinyl Collector',
    title: 'Indie Baker & Vinyl',
    subtitle: '20s–40s · Spiced pastries & warm records',
    image: '/src/assets/images/vibe_baker_vinyl_1797314939755.jpg',
  },
  {
    id: 'outdoors-reader',
    value: 'Outdoorsy Reader & Snack Connoisseur',
    title: 'Outdoorsy Reader & Snacks',
    subtitle: 'All ages · Cabin trails, wool & dark cacao',
    image: '/src/assets/images/vibe_outdoors_reader_1797314941019.jpg',
  },
  {
    id: 'cozy-gamer',
    value: 'Cozy Gamer & Night Owl',
    title: 'Cozy Gamer & Cocoa',
    subtitle: 'Teens–30s · Handhelds, knits & hot cocoa',
    image: '/src/assets/images/vibe_cozy_gamer_1797314940072.jpg',
  },
  {
    id: 'crafter-plants',
    value: 'Botanical Crafter & Sketchbook Lover',
    title: 'Botanical Crafter & Plants',
    subtitle: 'All ages · Watercolors, pens & ferns',
    image: '/src/assets/images/vibe_crafter_plants_1797314941169.jpg',
  },
];

interface HobbyOption {
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const HOBBY_PRESETS: ReadonlyArray<HobbyOption> = [
  { label: 'Matcha & Tea Rituals', Icon: Leaf },
  { label: 'Specialty Coffee', Icon: Coffee },
  { label: 'Film Photography', Icon: Camera },
  { label: 'Indie Baking', Icon: Utensils },
  { label: 'Vinyl & Lo-Fi', Icon: Disc3 },
  { label: 'Cozy Gaming', Icon: Gamepad2 },
  { label: 'Crosswords & Puzzles', Icon: Puzzle },
  { label: 'Sketching & Journaling', Icon: PenTool },
  { label: 'Houseplants & Botany', Icon: Sprout },
  { label: 'Camping & Trails', Icon: Tent },
  { label: 'Board & Card Games', Icon: Dices },
  { label: 'Artisan Snacks & Sweets', Icon: Candy },
  { label: 'Bookbinding & Reading', Icon: BookOpen },
  { label: 'Candle Making & Scents', Icon: Flame },
];

const MAX_HOBBIES = 5;

const BUDGET_DESCRIPTIONS: Record<number, { title: string; detail: string }> = {
  5: {
    title: 'Sweet & Tiny',
    detail: 'Nostalgic candies, zines, brass clips, and clever pocket treats.',
  },
  10: {
    title: 'Playful Everyday',
    detail: 'Artisan chocolates, pocket tools, desk upgrades, and cozy socks.',
  },
  15: {
    title: 'Signature Stuffer',
    detail: 'Specialty coffee/tea samplers, hand salves, and hobby gems.',
  },
  20: {
    title: 'Curated Keepsake',
    detail: 'Elevated micro-gadgets, beeswax sets, and small-batch craft gifts.',
  },
};

export const AccountOnboardingStepper: React.FC<AccountOnboardingStepperProps> = ({
  email,
  photoUrl,
  defaultDisplayName = '',
  onSave,
  onSignOut,
}) => {
  const [step, setStep] = useState(1);

  const [displayName, setDisplayName] = useState(defaultDisplayName);
  const [monogram, setMonogram] = useState(
    defaultDisplayName.trim().slice(0, 1).toUpperCase() || 'E'
  );
  const [gender, setGender] = useState<GenderOptionId>('woman');
  const [ageOrVibe, setAgeOrVibe] = useState<string>(VIBE_PRESETS[0].value);
  const [showCustomVibe, setShowCustomVibe] = useState(false);

  const [selectedHobbies, setSelectedHobbies] = useState<string[]>([
    'Matcha & Tea Rituals',
  ]);
  const [customHobbies, setCustomHobbies] = useState<string[]>([]);
  const [showAddHobby, setShowAddHobby] = useState(false);
  const [newHobbyText, setNewHobbyText] = useState('');

  const [budgetCap, setBudgetCap] = useState<BudgetCap>(15);
  const [customBudgetInput, setCustomBudgetInput] = useState<string>('15');
  const [knitStyle, setKnitStyle] = useState<KnitStyle>('fair-isle');
  const [primaryColor, setPrimaryColor] = useState<string>(KNIT_SWATCHES[0].primary);
  const [accentColor, setAccentColor] = useState<string>(KNIT_SWATCHES[0].accent);

  const [defaultLoc] = useState(() =>
    resolveDefaultLocationForBrowser(email || defaultDisplayName || 'elf')
  );
  const [selectedLocation, setSelectedLocation] = useState<{
    locationLabel: string;
    lat: number;
    lng: number;
  }>(defaultLoc);

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const previewMountRef = useRef<HTMLDivElement | null>(null);
  const previewControllerRef = useRef<LandingStockingSceneController | null>(null);

  // Mount live 3D stocking preview on right panel starting zoomed close onto tag (Step 1)
  useEffect(() => {
    const el = previewMountRef.current;
    if (!el) return;

    const controller = createLandingStockingScene(
      el,
      {
        knitStyle,
        primaryColor,
        accentColor,
        monogram: monogram || displayName.slice(0, 1) || 'E',
        label: displayName || 'You',
      },
      undefined,
      undefined,
      'tag'
    );
    previewControllerRef.current = controller;

    return () => {
      controller.dispose();
      previewControllerRef.current = null;
    };
    // Mount once; updates flow via effects below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Zoom near tag on Step 1 (Name & Monogram), zoom out to full stocking on Steps 2–6
  useEffect(() => {
    previewControllerRef.current?.setCameraFocus(step === 1 ? 'tag' : 'full');
  }, [step]);

  // Debounced sync of 3D preview stocking when user customizes name/monogram/knit/yarn
  useEffect(() => {
    const timer = window.setTimeout(() => {
      previewControllerRef.current?.updateStyle(
        knitStyle,
        primaryColor,
        accentColor,
        (monogram || displayName.slice(0, 1) || 'E').toUpperCase().slice(0, 2),
        displayName.trim() || 'You'
      );
    }, 180);
    return () => window.clearTimeout(timer);
  }, [knitStyle, primaryColor, accentColor, monogram, displayName]);

  const toggleHobby = (label: string) => {
    setErrorMsg(null);
    setSelectedHobbies((prev) => {
      if (prev.includes(label)) {
        return prev.filter((item) => item !== label);
      }
      if (prev.length >= MAX_HOBBIES) {
        setErrorMsg(`You can select up to ${MAX_HOBBIES} hobbies.`);
        return prev;
      }
      return [...prev, label];
    });
  };

  const handleAddCustomHobby = () => {
    const cleaned = newHobbyText.trim().slice(0, 60);
    if (!cleaned) return;
    setErrorMsg(null);

    const existingPreset = HOBBY_PRESETS.find(
      (h) => h.label.toLowerCase() === cleaned.toLowerCase()
    );
    const canonical = existingPreset ? existingPreset.label : cleaned;

    if (!existingPreset && !customHobbies.some((h) => h.toLowerCase() === cleaned.toLowerCase())) {
      setCustomHobbies((prev) => [...prev, canonical]);
    }

    setSelectedHobbies((prev) => {
      if (prev.some((h) => h.toLowerCase() === canonical.toLowerCase())) return prev;
      if (prev.length >= MAX_HOBBIES) {
        setErrorMsg(`Added "${canonical}" — deselect one hobby to pick more than ${MAX_HOBBIES}.`);
        return prev;
      }
      return [...prev, canonical];
    });

    setNewHobbyText('');
    setShowAddHobby(false);
  };

  const selectedGenderLabel =
    GENDER_OPTIONS.find((g) => g.id === gender)?.label || 'Prefer not to say';

  const composedAgeOrVibe =
    gender !== 'unspecified'
      ? `${selectedGenderLabel} · ${ageOrVibe.trim() || VIBE_PRESETS[0].value}`.slice(0, 120)
      : (ageOrVibe.trim() || VIBE_PRESETS[0].value).slice(0, 120);

  const validateCurrentStep = (): boolean => {
    setErrorMsg(null);
    if (step === 1) {
      if (!displayName.trim()) {
        setErrorMsg('Please enter your display name before continuing.');
        return false;
      }
      if (!monogram.trim()) {
        setMonogram(displayName.trim().slice(0, 1).toUpperCase());
      }
    }
    if (step === 2 && !gender) {
      setErrorMsg('Please select a gender option to continue.');
      return false;
    }
    if (step === 3 && !ageOrVibe.trim()) {
      setErrorMsg('Choose or enter a cozy vibe so AI gift matches fit your style.');
      return false;
    }
    if (step === 5) {
      const parsed = Number(customBudgetInput);
      if (!customBudgetInput.trim() || !Number.isFinite(parsed) || parsed < 1 || parsed > 500) {
        setErrorMsg('Please enter a target budget amount between $1 and $500.');
        return false;
      }
      setBudgetCap(Math.round(parsed * 100) / 100);
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    setStep((s) => Math.min(STEPS.length, s + 1));
  };

  const handleBack = () => {
    setErrorMsg(null);
    setStep((s) => Math.max(1, s - 1));
  };

  const handleCreateAccountClick = async () => {
    if (step !== STEPS.length || saving) return;
    if (!validateCurrentStep()) return;

    setSaving(true);
    setErrorMsg(null);
    try {
      await onSave({
        displayName: displayName.trim(),
        ageOrVibe: composedAgeOrVibe,
        hobbies: selectedHobbies.slice(0, MAX_HOBBIES),
        budgetCap,
        monogram: (monogram.trim() || displayName.trim().slice(0, 1) || 'E')
          .toUpperCase()
          .slice(0, 2),
        knitStyle,
        primaryColor,
        accentColor,
        locationLabel: selectedLocation.locationLabel,
        lat: selectedLocation.lat,
        lng: selectedLocation.lng,
      });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to create your account right now.');
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f1e7] text-[#16241c] flex flex-col">
      {/* Full-Page Top Bar with Stepper Progress */}
      <header className="w-full bg-[#131a15] text-[#faf5eb] border-b border-[#2a392e] px-4 sm:px-8 h-16 flex items-center justify-between gap-6">
        <span className="inline-flex items-center gap-2.5 font-christmas text-2xl font-bold tracking-wide text-[#faf5eb] whitespace-nowrap shrink-0">
          <img
            src="/assets/santa-logo.png"
            alt="Secret Santa logo"
            className="w-10 h-10 object-contain shrink-0"
          />
          <span>Secret Santa</span>
        </span>

        {/* Stepper Indicator */}
        <nav
          aria-label="Account setup progress"
          className="hidden md:flex items-center gap-2 lg:gap-3 text-xs"
        >
          {STEPS.map((item, idx) => {
            const isCurrent = step === item.id;
            const isCompleted = step > item.id;
            const canClick = item.id < step;
            return (
              <React.Fragment key={item.id}>
                <button
                  type="button"
                  disabled={!canClick}
                  onClick={() => canClick && setStep(item.id)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                    isCurrent
                      ? 'text-[#faf5eb] font-semibold'
                      : isCompleted
                      ? 'text-[#e9d8a6] hover:text-white cursor-pointer'
                      : 'text-[#738578] cursor-default'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-md font-mono-tabular text-[11px] flex items-center justify-center border ${
                      isCurrent
                        ? 'bg-[#9b2226] border-[#9b2226] text-white'
                        : isCompleted
                        ? 'bg-[#1b4332] border-[#386b52] text-[#e9d8a6]'
                        : 'bg-[#1b241e] border-[#2e3d33] text-[#738578]'
                    }`}
                  >
                    {isCompleted ? <Check className="w-3 h-3" /> : item.id}
                  </span>
                  <span>{item.short}</span>
                </button>
                {idx < STEPS.length - 1 && (
                  <span className="w-2.5 lg:w-4 h-px bg-[#2f4034]" aria-hidden="true" />
                )}
              </React.Fragment>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:flex items-center gap-2 text-xs text-[#cfd6ce]">
            {photoUrl && (
              <img
                src={photoUrl}
                alt={displayName || 'Google account'}
                className="w-6 h-6 rounded-full object-cover border border-[#3a4d3f]"
                referrerPolicy="no-referrer"
              />
            )}
            <span className="max-w-[160px] truncate">{email}</span>
          </div>
          <button
            type="button"
            onClick={() => void onSignOut()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#1f2c23] border border-[#324638] text-[#efe9dc] hover:bg-[#2a3b30] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Switch Account</span>
          </button>
        </div>
      </header>

      {/* Thin Continuous Progress Strip */}
      <div className="w-full h-1 bg-[#dfd4be]">
        <div
          className="h-full bg-[#9b2226] transition-all duration-300"
          style={{ width: `${(step / STEPS.length) * 100}%` }}
        />
      </div>

      {/* Full-Page Split Layout: Question Stepper Left + Live 3D Stocking Right */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Question Stepper */}
        <section className="lg:col-span-7 flex flex-col justify-center px-5 sm:px-10 lg:px-12 py-10 lg:py-12">
          <form
            onSubmit={(e) => e.preventDefault()}
            className="w-full max-w-2xl mx-auto space-y-7"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono-tabular font-semibold text-[#9b2226]">
                  Step 0{step} of 0{STEPS.length} · {STEPS[step - 1].label}
                </span>
                <span className="text-[#657168] md:hidden font-mono-tabular">
                  {Math.round((step / STEPS.length) * 100)}%
                </span>
              </div>

              {step === 1 && (
                <>
                  <h1 className="text-3xl sm:text-4xl font-display text-[#16241c] leading-tight">
                    Create your stocking account — what should we stitch on your tag?
                  </h1>
                  <p className="text-sm text-[#57635a] leading-relaxed">
                    Your Google account ({email}) is connected. Watch your name and monogram zoom in clearly on the 3D brass tag as you type.
                  </p>
                </>
              )}

              {step === 2 && (
                <>
                  <h1 className="text-3xl sm:text-4xl font-display text-[#16241c] leading-tight">
                    How do you identify?
                  </h1>
                  <p className="text-sm text-[#57635a] leading-relaxed">
                    Choose the option that fits you best so Secret Santas and our gift matcher tailor suggestions naturally.
                  </p>
                </>
              )}

              {step === 3 && (
                <>
                  <h1 className="text-3xl sm:text-4xl font-display text-[#16241c] leading-tight">
                    Pick your age &amp; cozy vibe.
                  </h1>
                  <p className="text-sm text-[#57635a] leading-relaxed">
                    Select the lifestyle aesthetic that feels most like you—or add a custom vibe for spot-on stuffer ideas.
                  </p>
                </>
              )}

              {step === 4 && (
                <>
                  <h1 className="text-3xl sm:text-4xl font-display text-[#16241c] leading-tight">
                    Select your favorite hobbies.
                  </h1>
                  <p className="text-sm text-[#57635a] leading-relaxed">
                    Pick up to {MAX_HOBBIES} interests below, or tap + Add other to include your own niche favorites.
                  </p>
                </>
              )}

              {step === 5 && (
                <>
                  <h1 className="text-3xl sm:text-4xl font-display text-[#16241c] leading-tight">
                    Pick your target budget per stocking stuffer.
                  </h1>
                  <p className="text-sm text-[#57635a] leading-relaxed">
                    Every suggestion and price check on your stocking stays aligned to this cap—you can adjust it anytime later.
                  </p>
                </>
              )}

              {step === 6 && (
                <>
                  <h1 className="text-3xl sm:text-4xl font-display text-[#16241c] leading-tight">
                    Choose your 3D knit pattern and yarn colors.
                  </h1>
                  <p className="text-sm text-[#57635a] leading-relaxed">
                    Watch your stocking update live beside you before entering your mantel workspace.
                  </p>
                </>
              )}
            </div>

            {/* Step 1 Content */}
            {step === 1 && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#3b473e] mb-1.5">
                      Display Name
                    </label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDisplayName(val);
                        if (val.trim()) {
                          setMonogram(val.trim().slice(0, 1).toUpperCase());
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleNext();
                        }
                      }}
                      maxLength={60}
                      placeholder="e.g., Alex"
                      className="w-full px-4 py-3 text-base rounded-xl bg-[#faf6ed] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
                      autoFocus
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#3b473e] mb-1.5">
                      Monogram (1-2)
                    </label>
                    <input
                      type="text"
                      value={monogram}
                      onChange={(e) =>
                        setMonogram(e.target.value.toUpperCase().slice(0, 2))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleNext();
                        }
                      }}
                      maxLength={2}
                      placeholder="A"
                      className="w-full px-4 py-3 text-base font-mono-tabular uppercase text-center rounded-xl bg-[#faf6ed] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3b473e] mb-1.5">
                    City / Region on the World Stockings Map
                  </label>
                  <select
                    value={selectedLocation.locationLabel}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === defaultLoc.locationLabel) {
                        setSelectedLocation(defaultLoc);
                        return;
                      }
                      const preset = WORLD_CITY_PRESETS.find((c) => c.label === val);
                      if (preset) {
                        const jittered = applyDeterministicJitter(
                          preset.lat,
                          preset.lng,
                          email || displayName || 'elf'
                        );
                        setSelectedLocation({
                          locationLabel: preset.label,
                          lat: jittered.lat,
                          lng: jittered.lng,
                        });
                      }
                    }}
                    className="w-full px-4 py-3 text-sm rounded-xl bg-[#faf6ed] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
                  >
                    {!WORLD_CITY_PRESETS.some(
                      (c) => c.label === defaultLoc.locationLabel
                    ) && (
                      <option value={defaultLoc.locationLabel}>
                        {defaultLoc.locationLabel} (Detected)
                      </option>
                    )}
                    {WORLD_CITY_PRESETS.map((city) => (
                      <option key={city.label} value={city.label}>
                        {city.label}
                        {city.label === defaultLoc.locationLabel ? ' (Detected)' : ''}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-[#5c685f] mt-1">
                    Only your approximate city is pinned on the shared Holiday Globe—never an exact address.
                  </p>
                </div>
              </div>
            )}

            {/* Step 2 Content: Gender Selector with Gender Icons */}
            {step === 2 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {GENDER_OPTIONS.map((opt) => {
                  const active = gender === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setGender(opt.id);
                        setErrorMsg(null);
                      }}
                      className={`flex items-center justify-between gap-3 px-5 py-4 rounded-2xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1b4332] text-[#faf5eb] border-[#1b4332]'
                          : 'bg-[#faf6ed] text-[#16241c] border-[#d6c8b0] hover:bg-[#efe7d6]'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <span
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                            active
                              ? 'bg-[#265842] border-[#3c735a] text-[#e9d8a6]'
                              : 'bg-[#f2ead9] border-[#dfd2bc] text-[#1b4332]'
                          }`}
                        >
                          <GenderIcon id={opt.id} className="w-5 h-5" />
                        </span>
                        <span className="text-sm font-semibold">{opt.label}</span>
                      </div>
                      {active && <Check className="w-4 h-4 text-[#e9d8a6] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Step 3 Content: Age & Cozy Vibe Selection Cards with Embedded Images */}
            {step === 3 && (
              <div>
                <div className="flex items-center justify-between gap-3 mb-2.5">
                  <span className="block text-xs font-semibold text-[#3b473e]">
                    Your Age &amp; Cozy Vibe
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowCustomVibe((v) => !v)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#9b2226] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{showCustomVibe ? 'Hide custom text' : 'Custom vibe'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {VIBE_PRESETS.map((preset) => {
                    const active = ageOrVibe === preset.value;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setAgeOrVibe(preset.value);
                          setErrorMsg(null);
                        }}
                        className={`group rounded-2xl border overflow-hidden text-left transition-colors cursor-pointer flex flex-col ${
                          active
                            ? 'bg-[#1b4332] text-[#faf5eb] border-[#1b4332]'
                            : 'bg-[#faf6ed] text-[#16241c] border-[#d6c8b0] hover:bg-[#efe7d6]'
                        }`}
                      >
                        <div className="relative aspect-[4/3] w-full bg-[#e6dcc8] overflow-hidden">
                          <img
                            src={preset.image}
                            alt={preset.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          {active && (
                            <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#1b4332] text-[#e9d8a6] border border-[#e9d8a6]/60 flex items-center justify-center shadow">
                              <Check className="w-3.5 h-3.5" />
                            </span>
                          )}
                        </div>
                        <div className="p-3 space-y-0.5">
                          <div className="text-xs font-semibold leading-snug">
                            {preset.title}
                          </div>
                          <div
                            className={`text-[11px] leading-snug ${
                              active ? 'text-[#cfe0d5]' : 'text-[#5d6960]'
                            }`}
                          >
                            {preset.subtitle}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {showCustomVibe && (
                  <div className="mt-3">
                    <input
                      type="text"
                      value={ageOrVibe}
                      onChange={(e) => setAgeOrVibe(e.target.value)}
                      maxLength={96}
                      placeholder="Write your custom age & cozy vibe..."
                      className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#faf6ed] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Step 4 Content: Hobbies Selection Grid + "+" Button */}
            {step === 4 && (
              <div>
                <div className="flex items-center justify-between gap-3 mb-2.5">
                  <span className="block text-xs font-semibold text-[#3b473e]">
                    Hobbies (select up to {MAX_HOBBIES} — optional)
                  </span>
                  <span className="text-xs font-mono-tabular text-[#657168]">
                    {selectedHobbies.length}/{MAX_HOBBIES} selected
                  </span>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {HOBBY_PRESETS.map(({ label, Icon }) => {
                    const active = selectedHobbies.includes(label);
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => toggleHobby(label)}
                        className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#1b4332] text-[#faf5eb] border-[#1b4332]'
                            : 'bg-[#faf6ed] text-[#2a382e] border-[#d6c8b0] hover:bg-[#efe7d6]'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{label}</span>
                      </button>
                    );
                  })}

                  {customHobbies.map((custom) => {
                    const active = selectedHobbies.includes(custom);
                    return (
                      <button
                        key={custom}
                        type="button"
                        onClick={() => toggleHobby(custom)}
                        className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#1b4332] text-[#faf5eb] border-[#1b4332]'
                            : 'bg-[#faf6ed] text-[#2a382e] border-[#d6c8b0] hover:bg-[#efe7d6]'
                        }`}
                      >
                        <Sparkles className="w-4 h-4 shrink-0" />
                        <span>{custom}</span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setShowAddHobby((v) => !v)}
                    aria-label="Add other hobby"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold border border-dashed border-[#9b2226] text-[#9b2226] bg-[#faf6ed] hover:bg-[#f5e7e6] transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4 shrink-0" />
                    <span>Add other</span>
                  </button>
                </div>

                {showAddHobby && (
                  <div className="mt-3 flex items-center gap-2">
                    <input
                      type="text"
                      value={newHobbyText}
                      onChange={(e) => setNewHobbyText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddCustomHobby();
                        }
                      }}
                      maxLength={60}
                      placeholder="Type another hobby (e.g., Origami, Pickleball)..."
                      className="flex-1 px-3.5 py-2.5 text-xs rounded-xl bg-[#faf6ed] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomHobby}
                      disabled={!newHobbyText.trim()}
                      className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#1b4332] text-[#faf5eb] hover:bg-[#143326] disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddHobby(false);
                        setNewHobbyText('');
                      }}
                      aria-label="Cancel adding hobby"
                      className="p-2.5 rounded-xl text-[#57635a] hover:bg-[#e8decb] transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Step 5 Content: Budget Cap */}
            {step === 5 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {BUDGET_PRESETS.map((cap) => {
                    const active = budgetCap === cap;
                    const info = BUDGET_DESCRIPTIONS[cap];
                    return (
                      <button
                        key={cap}
                        type="button"
                        onClick={() => {
                          setBudgetCap(cap);
                          setCustomBudgetInput(String(cap));
                          setErrorMsg(null);
                        }}
                        className={`p-4 rounded-2xl border text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#1b4332] text-[#faf5eb] border-[#1b4332]'
                            : 'bg-[#faf6ed] text-[#16241c] border-[#d6c8b0] hover:bg-[#efe7d6]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-2xl font-mono-tabular font-semibold">
                            ${cap}
                          </span>
                          <span
                            className={`text-xs font-medium ${
                              active ? 'text-[#e9d8a6]' : 'text-[#9b2226]'
                            }`}
                          >
                            {info.title}
                          </span>
                        </div>
                        <p
                          className={`mt-2 text-xs leading-relaxed ${
                            active ? 'text-[#d4e2d8]' : 'text-[#57635a]'
                          }`}
                        >
                          {info.detail}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div className="p-4 rounded-2xl bg-[#faf6ed] border border-[#d6c8b0]">
                  <label
                    htmlFor="custom-budget-input"
                    className="block text-xs font-semibold text-[#3b473e] mb-2"
                  >
                    Or enter your desired amount per stuffer
                  </label>
                  <div className="flex items-center gap-3">
                    <div className="relative flex-1 max-w-[220px]">
                      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-mono-tabular font-semibold text-[#6e7971]">
                        $
                      </span>
                      <input
                        id="custom-budget-input"
                        type="number"
                        min={1}
                        max={500}
                        step="1"
                        inputMode="decimal"
                        value={customBudgetInput}
                        onChange={(e) => {
                          const raw = e.target.value;
                          setCustomBudgetInput(raw);
                          setErrorMsg(null);
                          const num = Number(raw);
                          if (Number.isFinite(num) && num >= 1 && num <= 500) {
                            setBudgetCap(Math.round(num * 100) / 100);
                          }
                        }}
                        placeholder="e.g., 25"
                        className="w-full pl-8 pr-14 py-2.5 text-base font-mono-tabular font-semibold rounded-xl bg-[#f5efe2] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
                      />
                      <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-[#6e7971]">
                        USD
                      </span>
                    </div>
                    <p className="text-xs text-[#5d6960] leading-relaxed">
                      Any amount from $1 to $500 per stuffer.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Step 6 Content: Knit & Yarn */}
            {step === 6 && (
              <div className="space-y-6">
                <div>
                  <span className="block text-xs font-semibold text-[#3b473e] mb-2">
                    3D Knit Pattern
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {KNIT_STYLES.map((st) => (
                      <button
                        key={st.value}
                        type="button"
                        onClick={() => setKnitStyle(st.value)}
                        className={`py-3 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                          knitStyle === st.value
                            ? 'bg-[#1b4332] text-[#faf5eb] border-[#1b4332]'
                            : 'bg-[#faf6ed] text-[#16241c] border-[#d6c9b2] hover:bg-[#efe7d6]'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#3b473e] mb-2">
                    Yarn Palette
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {KNIT_SWATCHES.map((sw) => {
                      const active = primaryColor === sw.primary;
                      return (
                        <button
                          key={sw.label}
                          type="button"
                          onClick={() => {
                            setPrimaryColor(sw.primary);
                            setAccentColor(sw.accent);
                          }}
                          className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#1b4332] text-[#faf5eb] border-[#1b4332]'
                              : 'bg-[#faf6ed] text-[#16241c] border-[#d6c8b0] hover:bg-[#efe7d6]'
                          }`}
                        >
                          <span
                            className="w-7 h-7 rounded-lg border border-white/25 shrink-0"
                            style={{
                              background: `linear-gradient(135deg, ${sw.primary} 60%, ${sw.accent} 60%)`,
                            }}
                          />
                          <span className="text-xs font-medium">{sw.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-[#fae8e8] border border-[#e2b4b4] text-xs text-[#7f1d1d]">
                {errorMsg}
              </div>
            )}

            {/* Stepper Controls */}
            <div className="pt-4 border-t border-[#e0d5c1] flex items-center justify-between gap-4">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#efe7d6] text-[#2c382f] hover:bg-[#e5dac4] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
              ) : (
                <span className="text-xs text-[#657168]">
                  Takes less than 30 seconds
                </span>
              )}

              {step < STEPS.length ? (
                <button
                  key="continue-step-btn"
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-semibold bg-[#9b2226] text-[#faf5eb] hover:bg-[#7f1d1d] transition-colors cursor-pointer ml-auto"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  key="create-account-btn"
                  type="button"
                  disabled={saving}
                  onClick={() => void handleCreateAccountClick()}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-semibold bg-[#1b4332] text-[#faf5eb] hover:bg-[#143326] disabled:opacity-60 transition-colors cursor-pointer ml-auto"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {saving ? 'Creating Account...' : 'Create Account & Enter Mantel'}
                  </span>
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Right: Live 3D Stocking Preview & Profile Summary */}
        <aside className="lg:col-span-5 bg-[#131a15] text-[#faf5eb] border-t lg:border-t-0 lg:border-l border-[#2a392e] flex flex-col">
          <div className="relative flex-1 min-h-[360px] lg:min-h-[420px]">
            <div ref={previewMountRef} className="absolute inset-0 w-full h-full" />
            <div
              className="pointer-events-none absolute top-4 left-4 z-10 rounded-xl border border-[#394c3f] px-3 py-1.5 text-xs text-[#e9d8a6]"
              style={{ backgroundColor: 'rgba(19, 26, 21, 0.9)' }}
            >
              {step === 1 ? 'Tag & Monogram Close-Up' : 'Live 3D Stocking Preview'}
            </div>
          </div>

          <div className="p-6 border-t border-[#2a392e] bg-[#18221b] space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#cbb88b] font-medium">
                {displayName.trim() || 'Your Stocking'} · Monogram{' '}
                <span className="font-mono-tabular">
                  {(monogram || displayName.slice(0, 1) || 'E').toUpperCase()}
                </span>
              </span>
              <span className="font-mono-tabular text-[#e9d8a6] font-semibold">
                ${budgetCap} cap
              </span>
            </div>
            <p className="text-xs text-[#cfd6ce] truncate">
              {composedAgeOrVibe}
            </p>
            <p className="text-[11px] text-[#95a699] truncate">
              Hobbies:{' '}
              {selectedHobbies.length > 0
                ? selectedHobbies.join(' · ')
                : 'Optional — add anytime'}
            </p>
          </div>
        </aside>
      </main>
    </div>
  );
};
