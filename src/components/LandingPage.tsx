import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, EyeOff, Gift, Sparkles, ShoppingBag, Users } from 'lucide-react';
import { InteractiveSnowCanvas } from './InteractiveSnowCanvas';
import { LandingStockingViewport } from './LandingStockingViewport';
import { ChristmasCountdown } from './ChristmasCountdown';
import { LandingReviews } from './LandingReviews';
import { recordAndFetchTotalVisitors } from '../firebase';
import {
  LANDING_TRANSLATIONS,
  LANGUAGE_OPTIONS,
  LanguageResolution,
  SupportedLang,
} from '../i18n/landingTranslations';

interface LandingPageProps {
  signingIn: boolean;
  authError: string | null;
  onGetStarted: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  signingIn,
  authError,
  onGetStarted,
}) => {
  const snowHostRef = useRef<HTMLElement | null>(null);
  const [langState, setLangState] = useState<LanguageResolution>({
    lang: 'en',
    locale: 'en-US',
    nativeName: 'English',
  });
  const [visitorCount, setVisitorCount] = useState<number | null>(null);

  useEffect(() => {
    document.documentElement.lang = langState.lang;
  }, [langState.lang]);

  useEffect(() => {
    let active = true;
    recordAndFetchTotalVisitors()
      .then((count) => {
        if (active) setVisitorCount(count);
      })
      .catch(() => {
        // Structured Firestore error already logged in handleFirestoreError
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLanguageResolved = useCallback((resolution: LanguageResolution) => {
    setLangState(resolution);
  }, []);

  const handleSelectLanguage = useCallback((lang: SupportedLang) => {
    const option = LANGUAGE_OPTIONS.find((item) => item.lang === lang);
    if (option) {
      setLangState(option);
    }
  }, []);

  const t = LANDING_TRANSLATIONS[langState.lang];

  return (
    <div className="min-h-screen bg-[#131a15] text-[#faf5eb] flex flex-col">
      {/* Three-Zone Top Bar */}
      <header className="w-full bg-[#131a15] text-[#faf5eb] border-b border-[#2a392e] px-4 sm:px-8 h-20 flex items-center justify-between gap-8 relative z-20">
        <a
          href="#top"
          className="inline-flex items-center gap-3 font-christmas text-2xl sm:text-[30px] font-bold tracking-wide text-[#faf5eb] whitespace-nowrap shrink-0"
        >
          <img
            src="/assets/santa-logo.png"
            alt="Secret Santa logo"
            className="w-12 h-12 sm:w-14 sm:h-14 object-contain shrink-0"
          />
          <span>Secret Santa</span>
        </a>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#d4cec0]">
          <a
            href="#how-it-works"
            className="hover:text-[#faf5eb] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.navHowItWorks}
          </a>
          <a
            href="#features"
            className="hover:text-[#faf5eb] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.navFeatures}
          </a>
          <a
            href="#budgets"
            className="hover:text-[#faf5eb] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.navBudgets}
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onGetStarted}
            disabled={signingIn}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#9b2226] text-[#faf5eb] hover:bg-[#b52a2f] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>{signingIn ? t.connecting : t.getStarted}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Unified Dark Evergreen Canvas with Interactive Crystal Snowflakes */}
      <main
        ref={snowHostRef}
        className="relative flex-1 w-full bg-[#131a15] text-[#faf5eb] overflow-hidden"
      >
        <InteractiveSnowCanvas containerRef={snowHostRef} />

        {/* Editorial Holiday Hero */}
        <section
          id="top"
          className="relative z-10 w-full border-b border-[#253329]/80"
        >
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs font-semibold tracking-wide text-[#e9d8a6]">
                {t.heroKicker}
              </p>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-display font-semibold leading-[1.08] tracking-tight text-[#faf5eb]">
                {t.heroTitle}
              </h1>

              <p className="text-base sm:text-lg text-[#cfd6ce] leading-relaxed max-w-xl">
                {t.heroSubtitle}
              </p>

              {authError && (
                <div className="p-3.5 rounded-xl bg-[#3d1719] border border-[#8e2d31] text-xs text-[#fde2e2] max-w-lg">
                  {authError}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={onGetStarted}
                  disabled={signingIn}
                  className="inline-flex items-center gap-3 px-6 py-3.5 rounded-xl text-sm font-semibold bg-[#f6f1e7] text-[#16241c] hover:bg-[#e9d8a6] disabled:opacity-60 transition-colors cursor-pointer shadow-lg"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                  <span>
                    {signingIn ? t.signingInGoogle : t.getStartedGoogle}
                  </span>
                </button>

                <a
                  href="#how-it-works"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm font-medium border border-[#3a4d3f] text-[#eae4d6] hover:bg-[#1e2a22] transition-colors"
                >
                  <span>{t.exploreMantel}</span>
                </a>
              </div>

              <p className="text-xs text-[#95a699]">
                {t.snowHint}
              </p>
            </div>

            {/* Interactive Three.js Stocking Beside Hero */}
            <div className="lg:col-span-6">
              <LandingStockingViewport
                stockingHint={t.stockingHint}
                swirlSnowLabel={t.swirlSnow}
                tryNamePlaceholder={t.tryNamePlaceholder}
                zoomTagLabel={t.zoomTagLabel}
                zoomFullLabel={t.zoomFullLabel}
              />
            </div>
          </div>

          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 pb-12">
            <ChristmasCountdown
              lang={langState.lang}
              locale={langState.locale}
              copy={t}
              onLanguageResolved={handleLanguageResolved}
              onSelectLanguage={handleSelectLanguage}
            />
          </div>
        </section>

        {/* How It Works with 3D Dwarf Character Art */}
        <section
          id="how-it-works"
          className="relative z-10 max-w-[1280px] mx-auto w-full px-4 sm:px-8 py-14 lg:py-16"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#e9d8a6]">{t.howKicker}</p>
            <h2 className="text-3xl sm:text-4xl font-display text-[#faf5eb] mt-1">
              {t.howTitle}
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            <article className="bg-[#18241d]/90 border border-[#2c3d32] rounded-2xl overflow-hidden flex flex-col">
              <div className="relative aspect-[4/3] w-full bg-[#131a15] overflow-hidden">
                <img
                  src="/src/assets/images/dwarf_step_mantel_1797300575645.jpg"
                  alt={t.step1Title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#18241d] to-transparent"
                  aria-hidden="true"
                />
              </div>
              <div className="p-6 pt-3 space-y-2.5 flex-1">
                <span className="text-sm font-mono-tabular font-semibold text-[#e9d8a6]">
                  01.
                </span>
                <h3 className="text-xl font-display text-[#faf5eb]">
                  {t.step1Title}
                </h3>
                <p className="text-sm text-[#c6d1c8] leading-relaxed">
                  {t.step1Body}
                </p>
              </div>
            </article>

            <article className="bg-[#18241d]/90 border border-[#2c3d32] rounded-2xl overflow-hidden flex flex-col">
              <div className="relative aspect-[4/3] w-full bg-[#131a15] overflow-hidden">
                <img
                  src="/src/assets/images/dwarf_step_prompts_1797300576704.jpg"
                  alt={t.step2Title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#18241d] to-transparent"
                  aria-hidden="true"
                />
              </div>
              <div className="p-6 pt-3 space-y-2.5 flex-1">
                <span className="text-sm font-mono-tabular font-semibold text-[#e9d8a6]">
                  02.
                </span>
                <h3 className="text-xl font-display text-[#faf5eb]">
                  {t.step2Title}
                </h3>
                <p className="text-sm text-[#c6d1c8] leading-relaxed">
                  {t.step2Body}
                </p>
              </div>
            </article>

            <article className="bg-[#18241d]/90 border border-[#2c3d32] rounded-2xl overflow-hidden flex flex-col">
              <div className="relative aspect-[4/3] w-full bg-[#131a15] overflow-hidden">
                <img
                  src="/src/assets/images/dwarf_step_matcher_1797300576734.jpg"
                  alt={t.step3Title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#18241d] to-transparent"
                  aria-hidden="true"
                />
              </div>
              <div className="p-6 pt-3 space-y-2.5 flex-1">
                <span className="text-sm font-mono-tabular font-semibold text-[#e9d8a6]">
                  03.
                </span>
                <h3 className="text-xl font-display text-[#faf5eb]">
                  {t.step3Title}
                </h3>
                <p className="text-sm text-[#c6d1c8] leading-relaxed">
                  {t.step3Body}
                </p>
              </div>
            </article>
          </div>
        </section>

        {/* Features Grid on Matching Dark Evergreen Snow Backdrop */}
        <section
          id="features"
          className="relative z-10 w-full border-y border-[#253329]/80 bg-[#151e18]/55 py-14 lg:py-16"
        >
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-[#18241d]/80 border border-[#2c3d32] rounded-2xl p-6 space-y-2.5">
              <Gift className="w-5 h-5 text-[#e9d8a6]" />
              <h3 className="text-lg font-display text-[#faf5eb]">
                {t.feat1Title}
              </h3>
              <p className="text-sm text-[#c6d1c8] leading-relaxed">
                {t.feat1Body}
              </p>
            </div>

            <div className="bg-[#18241d]/80 border border-[#2c3d32] rounded-2xl p-6 space-y-2.5">
              <EyeOff className="w-5 h-5 text-[#e9d8a6]" />
              <h3 className="text-lg font-display text-[#faf5eb]">
                {t.feat2Title}
              </h3>
              <p className="text-sm text-[#c6d1c8] leading-relaxed">
                {t.feat2Body}
              </p>
            </div>

            <div className="bg-[#18241d]/80 border border-[#2c3d32] rounded-2xl p-6 space-y-2.5">
              <Sparkles className="w-5 h-5 text-[#e9d8a6]" />
              <h3 className="text-lg font-display text-[#faf5eb]">
                {t.feat3Title}
              </h3>
              <p className="text-sm text-[#c6d1c8] leading-relaxed">
                {t.feat3Body}
              </p>
            </div>

            <div className="bg-[#18241d]/80 border border-[#2c3d32] rounded-2xl p-6 space-y-2.5">
              <ShoppingBag className="w-5 h-5 text-[#e9d8a6]" />
              <h3 className="text-lg font-display text-[#faf5eb]">
                {t.feat4Title}
              </h3>
              <p className="text-sm text-[#c6d1c8] leading-relaxed">
                {t.feat4Body}
              </p>
            </div>
          </div>
        </section>

        {/* Budget Tiers & Final CTA on Matching Dark Evergreen Snow Backdrop */}
        <section
          id="budgets"
          className="relative z-10 max-w-[1280px] mx-auto w-full px-4 sm:px-8 py-14 lg:py-16"
        >
          <div className="bg-[#1b2f24]/90 text-[#faf5eb] rounded-2xl p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 border border-[#2e4b3a]">
            <div className="space-y-3 max-w-xl">
              <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-xs text-[#e9d8a6]">
                <span>$5</span>
                <span>·</span>
                <span>$10</span>
                <span>·</span>
                <span>$15</span>
                <span>·</span>
                <span>$20</span>
                <span>·</span>
                <span>{t.budgetLineSuffix}</span>
              </div>
              <h2 className="text-3xl font-display text-[#faf5eb]">
                {t.ctaTitle}
              </h2>
              <p className="text-sm text-[#d4e2d8] leading-relaxed">
                {t.ctaBody}
              </p>
            </div>

            <button
              type="button"
              onClick={onGetStarted}
              disabled={signingIn}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl text-sm font-semibold bg-[#f6f1e7] text-[#16241c] hover:bg-[#e9d8a6] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>{signingIn ? t.connectingGoogle : t.getStartedGoogle}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* Location-Based Reviews */}
        <LandingReviews locale={langState.locale} lang={langState.lang} />
      </main>

      {/* Footer with Grayscale Logo & Wrapped Christmas Copyright */}
      <footer className="relative z-20 mt-auto border-t border-[#e3d9c5] bg-[#f1eadc] px-4 sm:px-8 py-8 text-[#16241c]">
        <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-center gap-4 text-center sm:text-left">
          <img
            src="/assets/santa-logo.png"
            alt="Secret Santa monochrome seal"
            className="w-14 h-14 object-contain grayscale contrast-110 opacity-85 shrink-0"
          />
          <div className="max-w-md space-y-0.5">
            <p className="font-christmas text-xl sm:text-2xl font-bold tracking-wide text-[#2a342c] leading-snug">
              {t.footerRights}
            </p>
            <p className="text-xs text-[#636f66] leading-relaxed">
              {t.footerTagline}
            </p>
          </div>
        </div>
      </footer>

      {/* Real Total Visitor Count Below Footer */}
      <div className="relative z-20 border-t border-[#dfd4be] bg-[#e9e0ce] px-4 sm:px-8 py-3 text-[#2a342c]">
        <div className="max-w-[1280px] mx-auto flex items-center justify-center gap-2 text-xs">
          <Users className="w-3.5 h-3.5 text-[#5b695f] shrink-0" />
          <span className="text-[#525f56] font-medium">
            {t.totalVisitorsLabel}:
          </span>
          <span className="font-mono-tabular font-semibold text-[#16241c]">
            {visitorCount !== null ? visitorCount.toLocaleString(langState.locale) : '—'}
          </span>
        </div>
      </div>
    </div>
  );
};
