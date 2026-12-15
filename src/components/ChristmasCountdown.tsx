import React, { useCallback, useEffect, useMemo, useState } from 'react';
import tzLookup from 'tz-lookup';
import { Clock, Globe, MapPin, RefreshCw } from 'lucide-react';
import {
  LANGUAGE_OPTIONS,
  LandingCopy,
  LanguageResolution,
  SupportedLang,
  resolveLanguageFromTimeZone,
} from '../i18n/landingTranslations';

type LocationStatus = 'idle' | 'requesting' | 'granted' | 'denied' | 'unsupported' | 'error';

interface ChristmasCountdownProps {
  lang: SupportedLang;
  locale: string;
  copy: LandingCopy;
  onLanguageResolved: (resolution: LanguageResolution) => void;
  onSelectLanguage: (lang: SupportedLang) => void;
}

interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

function getZonedParts(date: Date, timeZone: string): ZonedParts {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const map: Record<string, number> = {};
  for (const part of formatter.formatToParts(date)) {
    if (part.type !== 'literal') {
      map[part.type] = Number(part.value);
    }
  }

  return {
    year: map.year,
    month: map.month,
    day: map.day,
    hour: map.hour === 24 ? 0 : map.hour,
    minute: map.minute,
    second: map.second,
  };
}

function getTargetChristmasUtcMs(now: Date, timeZone: string): {
  targetUtcMs: number;
  targetYear: number;
  isChristmasDay: boolean;
} {
  const current = getZonedParts(now, timeZone);
  const isChristmasDay = current.month === 12 && current.day === 25;
  const targetYear =
    current.month === 12 && current.day > 25 ? current.year + 1 : current.year;

  // Convert targetYear-12-25 00:00:00 in the target IANA timezone into exact UTC ms
  const utcGuess = Date.UTC(targetYear, 11, 25, 0, 0, 0);
  const p1 = getZonedParts(new Date(utcGuess), timeZone);
  const asUtc1 = Date.UTC(p1.year, p1.month - 1, p1.day, p1.hour, p1.minute, p1.second);
  let targetUtcMs = utcGuess - (asUtc1 - utcGuess);

  // Second pass ensures exact midnight alignment across any timezone offset edge
  const p2 = getZonedParts(new Date(targetUtcMs), timeZone);
  const asUtc2 = Date.UTC(p2.year, p2.month - 1, p2.day, p2.hour, p2.minute, p2.second);
  targetUtcMs -= asUtc2 - utcGuess;

  return { targetUtcMs, targetYear, isChristmasDay };
}

function formatZoneLabel(tz: string): string {
  const parts = tz.split('/');
  return parts[parts.length - 1].replace(/_/g, ' ');
}

function formatCoord(lat: number, lon: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lonDir = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(2)}°${latDir}, ${Math.abs(lon).toFixed(2)}°${lonDir}`;
}

function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

export const ChristmasCountdown: React.FC<ChristmasCountdownProps> = ({
  lang,
  locale,
  copy,
  onLanguageResolved,
  onSelectLanguage,
}) => {
  const fallbackTz = useMemo(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    []
  );

  const [timeZone, setTimeZone] = useState<string>(fallbackTz);
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [status, setStatus] = useState<LocationStatus>('idle');
  const [now, setNow] = useState<Date>(() => new Date());

  // Tick every 250ms so seconds roll cleanly without jitter
  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 250);
    return () => window.clearInterval(id);
  }, []);

  const applyCoordinates = useCallback(
    (lat: number, lon: number) => {
      let resolvedTz = fallbackTz;
      try {
        const lookedUp = tzLookup(lat, lon);
        if (lookedUp) {
          resolvedTz = lookedUp;
        }
      } catch {
        resolvedTz = fallbackTz;
      }

      setTimeZone(resolvedTz);
      setCoords({ lat, lon });
      setStatus('granted');
      onLanguageResolved(resolveLanguageFromTimeZone(resolvedTz));
    },
    [fallbackTz, onLanguageResolved]
  );

  const requestLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setStatus('unsupported');
      return;
    }

    setStatus('requesting');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        applyCoordinates(position.coords.latitude, position.coords.longitude);
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setStatus('denied');
        } else {
          setStatus('error');
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000,
      }
    );
  }, [applyCoordinates]);

  // If browser permission was already granted previously, sync timezone + language on mount
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('permissions' in navigator)) return;
    let cancelled = false;
    navigator.permissions
      .query({ name: 'geolocation' as PermissionName })
      .then((res) => {
        if (!cancelled && res.state === 'granted') {
          requestLocation();
        }
      })
      .catch(() => {
        // Ignore browsers without permissions.query geolocation support
      });
    return () => {
      cancelled = true;
    };
  }, [requestLocation]);

  const statusMessage = useMemo(() => {
    if (status === 'unsupported') return copy.locationUnsupported;
    if (status === 'denied') return copy.locationDenied;
    if (status === 'error') return copy.locationError;
    return null;
  }, [copy.locationDenied, copy.locationError, copy.locationUnsupported, status]);

  const { targetUtcMs, targetYear, isChristmasDay } = useMemo(
    () => getTargetChristmasUtcMs(now, timeZone),
    [now, timeZone]
  );

  const remainingMs = isChristmasDay ? 0 : Math.max(0, targetUtcMs - now.getTime());
  const days = Math.floor(remainingMs / 86_400_000);
  const hours = Math.floor((remainingMs % 86_400_000) / 3_600_000);
  const minutes = Math.floor((remainingMs % 3_600_000) / 60_000);
  const seconds = Math.floor((remainingMs % 60_000) / 1000);

  const formattedLocalDate = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(locale, {
        timeZone,
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(now);
    } catch {
      return now.toDateString();
    }
  }, [locale, now, timeZone]);

  const formattedLocalTime = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(locale, {
        timeZone,
        hour: 'numeric',
        minute: '2-digit',
        second: '2-digit',
        timeZoneName: 'short',
      }).format(now);
    } catch {
      return now.toLocaleTimeString();
    }
  }, [locale, now, timeZone]);

  return (
    <div
      aria-label={copy.countdownTitle}
      className="mt-10 rounded-2xl bg-[#18241d]/90 border border-[#2e4335] p-5 sm:p-7 flex flex-col xl:flex-row xl:items-center justify-between gap-6"
    >
      {/* Left: Big Santa Logo + "Who's Naughty or Nice?" Text + Location Sync */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-6 min-w-0">
        <img
          src="/assets/santa-logo.png"
          alt="Santa checking who is naughty or nice"
          className="w-28 h-28 sm:w-32 sm:h-32 object-contain shrink-0 drop-shadow-lg"
        />

        <div className="space-y-2.5 min-w-0">
          <div className="space-y-1">
            <h2 className="font-christmas text-3xl sm:text-4xl font-bold tracking-wide text-[#faf5eb] leading-tight">
              {copy.naughtyOrNiceTitle}
            </h2>
            <p className="text-sm text-[#c6d1c8] leading-relaxed max-w-lg">
              {copy.naughtyOrNiceSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5">
            <span className="font-christmas text-xl sm:text-2xl font-bold tracking-wide text-[#e9d8a6] leading-none">
              {isChristmasDay
                ? `${copy.merryChristmas} ${targetYear}!`
                : `${copy.countdownTitle} ${targetYear}`}
            </span>
            <span className="text-xs font-medium text-[#95a699]">
              {status === 'granted' && coords
                ? `${copy.locationSynced} · ${formatZoneLabel(timeZone)} (${formatCoord(coords.lat, coords.lon)})`
                : `${copy.localClock} · ${formatZoneLabel(timeZone)}`}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs sm:text-sm text-[#d4ded6]">
            <span className="inline-flex items-center gap-1.5 font-mono-tabular">
              <Clock className="w-3.5 h-3.5 text-[#e9d8a6] shrink-0" />
              <span>
                {formattedLocalDate} · {formattedLocalTime}
              </span>
            </span>

            <button
              type="button"
              onClick={requestLocation}
              disabled={status === 'requesting'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                status === 'granted'
                  ? 'bg-[#203328] border-[#395945] text-[#e9d8a6] hover:bg-[#294032]'
                  : 'bg-[#9b2226] border-[#b52a2f] text-[#faf5eb] hover:bg-[#b52a2f]'
              } disabled:opacity-60`}
            >
              {status === 'requesting' ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <MapPin className="w-3.5 h-3.5" />
              )}
              <span>
                {status === 'requesting'
                  ? copy.locating
                  : status === 'granted'
                  ? copy.updateLocation
                  : copy.allowLocation}
              </span>
            </button>

            <label className="inline-flex items-center gap-1.5 bg-[#121b16] border border-[#324639] rounded-lg px-2.5 py-1 text-xs text-[#d4ded6]">
              <Globe className="w-3.5 h-3.5 text-[#e9d8a6] shrink-0" />
              <select
                aria-label="Language"
                value={lang}
                onChange={(e) => onSelectLanguage(e.target.value as SupportedLang)}
                className="bg-transparent text-xs text-[#faf5eb] focus:outline-none cursor-pointer"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.lang} value={opt.lang} className="bg-[#18241d] text-[#faf5eb]">
                    {opt.nativeName}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {statusMessage && (
            <p className="text-xs text-[#f3b6b6] max-w-xl leading-relaxed">
              {statusMessage}
            </p>
          )}
        </div>
      </div>

      {/* Right: Exact Days / Hours / Minutes / Seconds Readout */}
      {isChristmasDay ? (
        <div className="font-christmas text-3xl sm:text-4xl font-bold text-[#faf5eb] tracking-wide shrink-0">
          {copy.christmasDayBanner}
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-3 sm:gap-4 shrink-0">
          <div className="bg-[#121b16]/90 border border-[#2b3d31] rounded-xl px-3.5 py-2.5 text-center min-w-[68px] sm:min-w-[82px]">
            <div className="text-2xl sm:text-3xl font-mono-tabular font-semibold text-[#faf5eb] leading-tight">
              {pad2(days)}
            </div>
            <div className="text-[11px] font-medium text-[#9eb0a3] mt-0.5">
              {copy.days}
            </div>
          </div>

          <div className="bg-[#121b16]/90 border border-[#2b3d31] rounded-xl px-3.5 py-2.5 text-center min-w-[68px] sm:min-w-[82px]">
            <div className="text-2xl sm:text-3xl font-mono-tabular font-semibold text-[#faf5eb] leading-tight">
              {pad2(hours)}
            </div>
            <div className="text-[11px] font-medium text-[#9eb0a3] mt-0.5">
              {copy.hours}
            </div>
          </div>

          <div className="bg-[#121b16]/90 border border-[#2b3d31] rounded-xl px-3.5 py-2.5 text-center min-w-[68px] sm:min-w-[82px]">
            <div className="text-2xl sm:text-3xl font-mono-tabular font-semibold text-[#faf5eb] leading-tight">
              {pad2(minutes)}
            </div>
            <div className="text-[11px] font-medium text-[#9eb0a3] mt-0.5">
              {copy.minutes}
            </div>
          </div>

          <div className="bg-[#121b16]/90 border border-[#2b3d31] rounded-xl px-3.5 py-2.5 text-center min-w-[68px] sm:min-w-[82px]">
            <div className="text-2xl sm:text-3xl font-mono-tabular font-semibold text-[#e9d8a6] leading-tight">
              {pad2(seconds)}
            </div>
            <div className="text-[11px] font-medium text-[#9eb0a3] mt-0.5">
              {copy.seconds}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
