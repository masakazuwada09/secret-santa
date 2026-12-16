import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Gift,
  Globe,
  Layers,
  Map as MapIcon,
  MapPin,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  Participant,
  PublicProfile,
  PublicStocking,
  UserAccount,
  WishlistItem,
} from '../types';
import {
  applyDeterministicJitter,
  getFallbackLocationForProfile,
} from '../data/worldLocations';
import { StockingAvatar } from './StockingAvatar';

export type MapProjectionMode = 'globe' | 'mercator';
export type MapThemeMode = 'atlas' | 'night';
export type MapFilterMode = 'all' | 'circle' | 'wishes';

export interface WorldStockingPoint {
  id: string;
  kind: 'community' | 'recipient';
  ownerUid: string;
  participantId?: string;
  name: string;
  monogram: string;
  photoUrl: string;
  locationLabel: string;
  lat: number;
  lng: number;
  budgetCap: number;
  ageOrVibe: string;
  hobbies: string[];
  knitStyle: PublicProfile['knitStyle'];
  primaryColor: string;
  accentColor: string;
  stockingCount: number;
  isYou: boolean;
}

interface WorldStockingsMapProps {
  account: UserAccount;
  participants: Participant[];
  publicProfiles: PublicProfile[];
  publicStockings?: PublicStocking[];
  wishlists: WishlistItem[];
  onFocusStockingInMantel?: (participantId: string) => void;
  onToggleNotice?: (item: WishlistItem) => Promise<void>;
  onToggleGifted?: (item: WishlistItem) => Promise<void>;
  onBackToMantel?: () => void;
  compactAdminMode?: boolean;
}

const FALLBACK_OSM_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors',
    },
  },
  layers: [
    {
      id: 'osm-tiles',
      type: 'raster',
      source: 'osm',
    },
  ],
};

function getMapStyleUrl(theme: MapThemeMode): string {
  const maptilerKey = (import.meta.env.VITE_MAPTILER_API_KEY || '').trim();
  if (maptilerKey) {
    return theme === 'night'
      ? `https://api.maptiler.com/maps/dataviz-dark/style.json?key=${encodeURIComponent(maptilerKey)}`
      : `https://api.maptiler.com/maps/streets-v2/style.json?key=${encodeURIComponent(maptilerKey)}`;
  }
  return theme === 'night'
    ? 'https://tiles.openfreemap.org/styles/fiord'
    : 'https://tiles.openfreemap.org/styles/liberty';
}

export const WorldStockingsMap: React.FC<WorldStockingsMapProps> = ({
  account,
  participants,
  publicProfiles,
  publicStockings = [],
  wishlists,
  onFocusStockingInMantel,
  onToggleNotice,
  onToggleGifted,
  onBackToMantel,
  compactAdminMode = false,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<Map<string, maplibregl.Marker>>(new Map());
  const spinFrameRef = useRef<number | null>(null);
  const fallbackAppliedRef = useRef(false);

  const [projection, setProjection] = useState<MapProjectionMode>('globe');
  const [mapTheme, setMapTheme] = useState<MapThemeMode>('night');
  const [filterMode, setFilterMode] = useState<MapFilterMode>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [directoryOpen, setDirectoryOpen] = useState<boolean>(!compactAdminMode);
  const [isSpinning, setIsSpinning] = useState<boolean>(true);
  const [selectedPointId, setSelectedPointId] = useState<string | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [busyWishId, setBusyWishId] = useState<string | null>(null);

  // Combine all community stockings (/publicProfiles) and user's own recipient stockings
  const allPoints = useMemo<WorldStockingPoint[]>(() => {
    const points: WorldStockingPoint[] = [];
    const selfParticipant = participants.find((p) => p.isYou);

    publicProfiles.forEach((profile) => {
      const isSelf = profile.uid === account.uid;
      const fallback = getFallbackLocationForProfile(profile.uid);
      const lat =
        typeof profile.lat === 'number' && Number.isFinite(profile.lat)
          ? profile.lat
          : fallback.lat;
      const lng =
        typeof profile.lng === 'number' && Number.isFinite(profile.lng)
          ? profile.lng
          : fallback.lng;

      points.push({
        id: `elf-${profile.uid}`,
        kind: 'community',
        ownerUid: profile.uid,
        participantId: isSelf ? selfParticipant?.id : undefined,
        name: profile.displayName,
        monogram: profile.monogram,
        photoUrl: profile.photoUrl,
        locationLabel: profile.locationLabel || fallback.locationLabel,
        lat,
        lng,
        budgetCap: profile.budgetCap,
        ageOrVibe: profile.ageOrVibe,
        hobbies: profile.hobbies,
        knitStyle: profile.knitStyle,
        primaryColor: profile.primaryColor,
        accentColor: profile.accentColor,
        stockingCount: isSelf
          ? Math.max(profile.stockingCount, participants.length || 1)
          : Math.max(1, profile.stockingCount),
        isYou: isSelf,
      });
    });

    // If the signed-in user isn't in publicProfiles snapshot yet, include their self stocking
    if (account.uid && !publicProfiles.some((p) => p.uid === account.uid)) {
      const fallback = getFallbackLocationForProfile(account.uid);
      points.push({
        id: `elf-${account.uid}`,
        kind: 'community',
        ownerUid: account.uid,
        participantId: selfParticipant?.id,
        name: account.displayName,
        monogram: account.monogram,
        photoUrl: account.photoUrl,
        locationLabel: account.locationLabel || fallback.locationLabel,
        lat: account.lat ?? fallback.lat,
        lng: account.lng ?? fallback.lng,
        budgetCap: account.budgetCap,
        ageOrVibe: account.ageOrVibe,
        hobbies: account.hobbies,
        knitStyle: account.knitStyle,
        primaryColor: account.primaryColor,
        accentColor: account.accentColor,
        stockingCount: Math.max(1, participants.length),
        isYou: true,
      });
    }

    // Add each recipient stocking the user created on their mantel
    const homeLat = account.lat ?? getFallbackLocationForProfile(account.uid || 'home').lat;
    const homeLng = account.lng ?? getFallbackLocationForProfile(account.uid || 'home').lng;
    const homeLabel =
      account.locationLabel ||
      getFallbackLocationForProfile(account.uid || 'home').locationLabel;

    participants
      .filter((p) => !p.isYou)
      .forEach((recipient) => {
        const hasOwnCoords =
          typeof recipient.lat === 'number' &&
          typeof recipient.lng === 'number' &&
          Number.isFinite(recipient.lat) &&
          Number.isFinite(recipient.lng);

        const coords = hasOwnCoords
          ? { lat: recipient.lat!, lng: recipient.lng! }
          : applyDeterministicJitter(homeLat, homeLng, recipient.id);

        points.push({
          id: `recipient-${recipient.id}`,
          kind: 'recipient',
          ownerUid: account.uid,
          participantId: recipient.id,
          name: recipient.name,
          monogram: recipient.monogram,
          photoUrl: '',
          locationLabel: recipient.locationLabel || homeLabel,
          lat: coords.lat,
          lng: coords.lng,
          budgetCap: recipient.budgetCap,
          ageOrVibe: recipient.ageOrVibe,
          hobbies: recipient.hobbies,
          knitStyle: recipient.knitStyle,
          primaryColor: recipient.primaryColor,
          accentColor: recipient.accentColor,
          stockingCount: 1,
          isYou: false,
        });
      });

    // Add synced recipient stockings from other community users (and Santa's full globe)
    const profileMap = new Map(publicProfiles.map((p) => [p.uid, p]));
    publicStockings
      .filter(
        (s) =>
          !s.isYou &&
          !(participants.length > 0 && s.ownerUid === account.uid)
      )
      .forEach((s) => {
        const ownerProfile = profileMap.get(s.ownerUid);
        const ownerFallback = getFallbackLocationForProfile(s.ownerUid || s.id);
        const hasOwnCoords =
          typeof s.lat === 'number' &&
          typeof s.lng === 'number' &&
          Number.isFinite(s.lat) &&
          Number.isFinite(s.lng);
        const baseLat = hasOwnCoords
          ? s.lat!
          : ownerProfile?.lat ?? ownerFallback.lat;
        const baseLng = hasOwnCoords
          ? s.lng!
          : ownerProfile?.lng ?? ownerFallback.lng;
        const coords = hasOwnCoords
          ? { lat: baseLat, lng: baseLng }
          : applyDeterministicJitter(baseLat, baseLng, s.id);

        points.push({
          id: `pubstock-${s.id}`,
          kind: 'recipient',
          ownerUid: s.ownerUid,
          name: s.name,
          monogram: s.monogram,
          photoUrl: '',
          locationLabel:
            s.locationLabel || ownerProfile?.locationLabel || ownerFallback.locationLabel,
          lat: coords.lat,
          lng: coords.lng,
          budgetCap: s.budgetCap,
          ageOrVibe: s.ageOrVibe,
          hobbies: s.hobbies,
          knitStyle: s.knitStyle,
          primaryColor: s.primaryColor,
          accentColor: s.accentColor,
          stockingCount: 1,
          isYou: false,
        });
      });

    return points;
  }, [account, participants, publicProfiles, publicStockings]);

  const wishesByOwner = useMemo(() => {
    const map = new Map<string, WishlistItem[]>();
    wishlists.forEach((w) => {
      const arr = map.get(w.ownerUid) || [];
      arr.push(w);
      map.set(w.ownerUid, arr);
    });
    return map;
  }, [wishlists]);

  const filteredPoints = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allPoints.filter((pt) => {
      if (filterMode === 'circle' && pt.ownerUid !== account.uid) return false;
      if (
        filterMode === 'wishes' &&
        (pt.kind !== 'community' || (wishesByOwner.get(pt.ownerUid)?.length || 0) === 0)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        pt.name.toLowerCase().includes(q) ||
        pt.locationLabel.toLowerCase().includes(q) ||
        pt.ageOrVibe.toLowerCase().includes(q) ||
        pt.hobbies.some((h) => h.toLowerCase().includes(q))
      );
    });
  }, [allPoints, filterMode, searchQuery, account.uid, wishesByOwner]);

  const globalTotals = useMemo(() => {
    const totalElves = publicProfiles.length || (account.uid ? 1 : 0);
    const totalStockings = publicProfiles.reduce((sum, p) => {
      const count =
        p.uid === account.uid
          ? Math.max(p.stockingCount, participants.length || 1)
          : Math.max(1, p.stockingCount);
      return sum + count;
    }, 0);
    const cities = new Set(allPoints.map((p) => p.locationLabel)).size;
    return {
      totalElves,
      totalStockings: Math.max(totalStockings, publicStockings.length, participants.length),
      cities,
    };
  }, [publicProfiles, publicStockings.length, account.uid, participants.length, allPoints]);

  const selectedPoint = useMemo(
    () => allPoints.find((p) => p.id === selectedPointId) || null,
    [allPoints, selectedPointId]
  );

  // Initialize MapLibre GL map
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    fallbackAppliedRef.current = false;

    const initialCenter: [number, number] =
      typeof account.lng === 'number' && typeof account.lat === 'number'
        ? [account.lng, account.lat]
        : [15, 24];

    const map = new maplibregl.Map({
      container,
      style: getMapStyleUrl(mapTheme),
      center: initialCenter,
      zoom: compactAdminMode ? 1.35 : 1.75,
      pitch: 12,
      attributionControl: false,
    });

    map.addControl(
      new maplibregl.AttributionControl({ compact: true }),
      'bottom-right'
    );

    const applyProjectionAndSky = () => {
      try {
        map.setProjection({ type: projection });
        const anyMap = map as unknown as {
          setSky?: (spec: Record<string, unknown>) => void;
        };
        if (typeof anyMap.setSky === 'function') {
          anyMap.setSky(
            mapTheme === 'night'
              ? {
                  'sky-color': '#09110c',
                  'horizon-color': '#183022',
                  'sky-horizon-blend': 0.55,
                  'atmosphere-blend': [
                    'interpolate',
                    ['linear'],
                    ['zoom'],
                    0,
                    0.9,
                    5,
                    0.5,
                    7,
                    0,
                  ],
                }
              : {
                  'sky-color': '#cfe3f5',
                  'horizon-color': '#f5f1e6',
                  'sky-horizon-blend': 0.5,
                  'atmosphere-blend': [
                    'interpolate',
                    ['linear'],
                    ['zoom'],
                    0,
                    0.75,
                    5,
                    0.4,
                    7,
                    0,
                  ],
                }
          );
        }
      } catch {
        // Ignore if style is still settling
      }
      setMapReady(true);
    };

    map.on('style.load', applyProjectionAndSky);

    map.on('error', () => {
      if (!fallbackAppliedRef.current) {
        fallbackAppliedRef.current = true;
        try {
          map.setStyle(FALLBACK_OSM_STYLE);
        } catch {
          // Ignore
        }
      }
    });

    const stopSpinOnInteract = () => setIsSpinning(false);
    map.on('mousedown', stopSpinOnInteract);
    map.on('touchstart', stopSpinOnInteract);
    map.on('wheel', stopSpinOnInteract);

    mapRef.current = map;

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current.clear();
      if (spinFrameRef.current !== null) {
        cancelAnimationFrame(spinFrameRef.current);
      }
      map.remove();
      mapRef.current = null;
      setMapReady(false);
    };
    // Initialize map once; style & projection updates handled in effects below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update map style when theme switches
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    fallbackAppliedRef.current = false;
    map.setStyle(getMapStyleUrl(mapTheme));
  }, [mapTheme]);

  // Update projection mode (3D Globe like earthglobe.app vs Flat Mercator like truesize.net)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    try {
      map.setProjection({ type: projection });
    } catch {
      // Wait for next style.load
    }
  }, [projection, mapReady]);

  // Gentle Earth rotation when 3D Globe spin is active
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !isSpinning || projection !== 'globe') {
      if (spinFrameRef.current !== null) {
        cancelAnimationFrame(spinFrameRef.current);
        spinFrameRef.current = null;
      }
      return;
    }

    let lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      if (mapRef.current && mapRef.current.getZoom() < 3.4) {
        const c = mapRef.current.getCenter();
        mapRef.current.setCenter([c.lng + dt * 4.2, c.lat]);
      }
      spinFrameRef.current = requestAnimationFrame(tick);
    };
    spinFrameRef.current = requestAnimationFrame(tick);

    return () => {
      if (spinFrameRef.current !== null) {
        cancelAnimationFrame(spinFrameRef.current);
        spinFrameRef.current = null;
      }
    };
  }, [isSpinning, projection, mapReady]);

  // Sync HTML stocking point markers onto MapLibre map
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current.clear();

    filteredPoints.forEach((pt) => {
      const isSelected = pt.id === selectedPointId;
      const el = document.createElement('button');
      el.type = 'button';
      el.setAttribute('aria-label', `${pt.name} stocking in ${pt.locationLabel}`);
      el.style.cssText = [
        'position: relative;',
        'display: flex;',
        'align-items: center;',
        'justify-content: center;',
        'width: 38px;',
        'height: 38px;',
        'border-radius: 9999px;',
        `background: ${pt.primaryColor};`,
        `color: ${pt.accentColor};`,
        `border: 2.5px solid ${isSelected ? '#f4d35e' : pt.isYou ? '#e9d8a6' : '#faf5eb'};`,
        `box-shadow: ${isSelected ? '0 0 0 4px rgba(244, 211, 94, 0.45), 0 8px 20px rgba(0,0,0,0.55)' : '0 4px 14px rgba(0,0,0,0.45)'};`,
        'cursor: pointer;',
        'transition: transform 160ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 160ms ease;',
        `transform: ${isSelected ? 'scale(1.18)' : 'scale(1)'};`,
        'padding: 0;',
        'overflow: visible;',
      ].join('');

      if (pt.photoUrl) {
        const img = document.createElement('img');
        img.src = pt.photoUrl;
        img.alt = pt.name;
        img.referrerPolicy = 'no-referrer';
        img.style.cssText =
          'width: 100%; height: 100%; object-fit: cover; border-radius: 9999px; display: block;';
        el.appendChild(img);
      } else {
        const span = document.createElement('span');
        span.textContent = pt.monogram;
        span.style.cssText =
          'font-family: Fraunces, Georgia, serif; font-weight: 700; font-size: 13px; letter-spacing: 0.04em; line-height: 1;';
        el.appendChild(span);
      }

      if (pt.stockingCount > 1) {
        const badge = document.createElement('span');
        badge.textContent = `×${pt.stockingCount}`;
        badge.style.cssText = [
          'position: absolute;',
          '-top: 5px;',
          '-right: 6px;',
          'background: #9b2226;',
          'color: #faf5eb;',
          'border: 1.5px solid #faf5eb;',
          'border-radius: 9999px;',
          'font-family: JetBrains Mono, monospace;',
          'font-size: 10px;',
          'font-weight: 700;',
          'padding: 1px 5px;',
          'line-height: 1.1;',
          'box-shadow: 0 2px 6px rgba(0,0,0,0.35);',
        ].join('');
        el.appendChild(badge);
      } else if (pt.kind === 'recipient') {
        const tag = document.createElement('span');
        tag.textContent = '★';
        tag.style.cssText = [
          'position: absolute;',
          '-bottom: 3px;',
          '-right: 4px;',
          'background: #1b4332;',
          'color: #e9d8a6;',
          'border: 1px solid #faf5eb;',
          'border-radius: 9999px;',
          'font-size: 9px;',
          'width: 15px;',
          'height: 15px;',
          'display: flex;',
          'align-items: center;',
          'justify-content: center;',
        ].join('');
        el.appendChild(tag);
      }

      el.addEventListener('mouseenter', () => {
        el.style.transform = isSelected ? 'scale(1.22)' : 'scale(1.12)';
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = isSelected ? 'scale(1.18)' : 'scale(1)';
      });
      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        handleFlyToPoint(pt);
      });

      const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat([pt.lng, pt.lat])
        .addTo(map);

      markersRef.current.set(pt.id, marker);
    });
  }, [filteredPoints, selectedPointId]);

  const handleFlyToPoint = (pt: WorldStockingPoint) => {
    setIsSpinning(false);
    setSelectedPointId(pt.id);
    mapRef.current?.flyTo({
      center: [pt.lng, pt.lat],
      zoom: Math.max(mapRef.current.getZoom(), 4.6),
      duration: 1050,
      essential: true,
    });
  };

  const handleResetView = () => {
    setSelectedPointId(null);
    mapRef.current?.flyTo({
      center: [account.lng ?? 15, account.lat ?? 24],
      zoom: compactAdminMode ? 1.35 : 1.75,
      pitch: 12,
      duration: 950,
    });
  };

  const selectedOwnerWishes = selectedPoint
    ? wishesByOwner.get(selectedPoint.ownerUid) || []
    : [];

  return (
    <section
      aria-label="Global Stockings Map"
      className={`relative w-full overflow-hidden select-none ${
        compactAdminMode
          ? 'h-[520px] rounded-2xl border border-[#ddd2bf]'
          : 'h-full'
      }`}
      style={{
        background:
          mapTheme === 'night'
            ? 'radial-gradient(circle at 50% 45%, #16281e 0%, #09110c 72%)'
            : 'radial-gradient(circle at 50% 45%, #e3eef6 0%, #c8dceb 80%)',
      }}
    >
      {/* MapLibre GL Canvas */}
      <div ref={mapContainerRef} className="absolute inset-0 w-full h-full" />

      {/* Top HUD: Global Totals + Filter + Projection Controls */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 z-10 flex flex-wrap items-start justify-between gap-2.5">
        {/* Left Summary Card */}
        <div className="pointer-events-auto flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-[#faf6ed]/92 backdrop-blur-md border border-[#d6c8b0] text-[#16241c] shadow-lg">
          <div className="w-8 h-8 rounded-lg bg-[#9b2226] text-[#faf5eb] flex items-center justify-center shrink-0">
            <Globe className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold leading-tight text-[#16241c]">
              World Stockings Globe
            </p>
            <p className="text-[11px] text-[#57635a] font-mono-tabular whitespace-nowrap">
              {globalTotals.totalStockings} stockings · {globalTotals.totalElves} elves ·{' '}
              {globalTotals.cities} {globalTotals.cities === 1 ? 'city' : 'cities'}
            </p>
          </div>
          {onBackToMantel && (
            <button
              type="button"
              onClick={onBackToMantel}
              className="ml-2 px-2.5 py-1 rounded-lg bg-[#1b4332] text-[#faf5eb] text-[11px] font-semibold hover:bg-[#143326] transition-colors cursor-pointer whitespace-nowrap"
            >
              3D Mantel
            </button>
          )}
        </div>

        {/* Right Controls: 3D Globe / Flat Map + Theme + Zoom */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <div className="flex items-center p-1 rounded-xl bg-[#faf6ed]/92 backdrop-blur-md border border-[#d6c8b0] shadow-lg">
            <button
              type="button"
              onClick={() => setProjection('globe')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                projection === 'globe'
                  ? 'bg-[#1b4332] text-[#faf5eb]'
                  : 'text-[#3b473e] hover:text-[#16241c]'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>3D Globe</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsSpinning(false);
                setProjection('mercator');
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                projection === 'mercator'
                  ? 'bg-[#1b4332] text-[#faf5eb]'
                  : 'text-[#3b473e] hover:text-[#16241c]'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>Flat World</span>
            </button>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#faf6ed]/92 backdrop-blur-md border border-[#d6c8b0] shadow-lg">
            <button
              type="button"
              onClick={() =>
                setMapTheme((t) => (t === 'night' ? 'atlas' : 'night'))
              }
              title={mapTheme === 'night' ? 'Switch to Classic Atlas' : 'Switch to Holiday Night'}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#16241c] hover:bg-[#e8decb] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Layers className="w-3.5 h-3.5 text-[#9b2226]" />
              <span className="hidden sm:inline">
                {mapTheme === 'night' ? 'Night Sky' : 'Classic Atlas'}
              </span>
            </button>

            {projection === 'globe' && (
              <button
                type="button"
                onClick={() => setIsSpinning((v) => !v)}
                title={isSpinning ? 'Pause Earth spin' : 'Spin Earth gently'}
                aria-label={isSpinning ? 'Pause Earth spin' : 'Spin Earth gently'}
                className="p-1.5 rounded-lg text-[#16241c] hover:bg-[#e8decb] transition-colors cursor-pointer"
              >
                {isSpinning ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => mapRef.current?.zoomIn()}
              aria-label="Zoom in"
              title="Zoom in"
              className="p-1.5 rounded-lg text-[#16241c] hover:bg-[#e8decb] transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => mapRef.current?.zoomOut()}
              aria-label="Zoom out"
              title="Zoom out"
              className="p-1.5 rounded-lg text-[#16241c] hover:bg-[#e8decb] transition-colors cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={handleResetView}
              aria-label="Reset world view"
              title="Reset world view"
              className="p-1.5 rounded-lg text-[#16241c] hover:bg-[#e8decb] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Left Collapsible Stockings Directory */}
      {!compactAdminMode && (
        <div className="pointer-events-none absolute top-[72px] left-3 bottom-4 z-10 flex items-start gap-2">
          {directoryOpen ? (
            <aside className="pointer-events-auto w-[280px] sm:w-[300px] max-h-full flex flex-col rounded-2xl bg-[#faf6ed]/92 backdrop-blur-md border border-[#d6c8b0] text-[#16241c] shadow-xl overflow-hidden">
              <div className="p-3 border-b border-[#e5dac6] space-y-2.5 shrink-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#16241c] flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-[#9b2226]" />
                    <span>All Created Stockings ({filteredPoints.length})</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setDirectoryOpen(false)}
                    aria-label="Collapse stockings directory"
                    className="p-1 rounded-lg text-[#5d6960] hover:text-[#16241c] hover:bg-[#e8decb] cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#636f66] absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search name, city, hobby..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-[#f3ecde] border border-[#cfc2ab] text-[#16241c] focus:outline-none focus:border-[#1b4332]"
                  />
                </div>

                <div className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-[#ebe2cf]">
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'circle', label: 'My Circle' },
                      { id: 'wishes', label: 'With Wishes' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFilterMode(tab.id)}
                      className={`py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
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

              <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
                {filteredPoints.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[#636f66]">
                    No stockings match that filter.
                  </p>
                ) : (
                  filteredPoints.map((pt) => {
                    const active = pt.id === selectedPointId;
                    const wishCount =
                      pt.kind === 'community'
                        ? wishesByOwner.get(pt.ownerUid)?.length || 0
                        : 0;
                    return (
                      <button
                        key={pt.id}
                        type="button"
                        onClick={() => handleFlyToPoint(pt)}
                        className={`w-full text-left p-2.5 rounded-xl border transition-colors cursor-pointer flex items-center gap-2.5 ${
                          active
                            ? 'bg-[#1b4332] text-[#faf5eb] border-[#1b4332]'
                            : 'bg-[#f5efe2]/90 text-[#16241c] border-[#e2d7c4] hover:bg-[#ebe2cf]'
                        }`}
                      >
                        {pt.photoUrl ? (
                          <img
                            src={pt.photoUrl}
                            alt={pt.name}
                            referrerPolicy="no-referrer"
                            className="w-9 h-9 rounded-full object-cover border border-[#cbbba0] shrink-0"
                          />
                        ) : (
                          <span
                            className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-display font-bold border border-black/15 shrink-0"
                            style={{
                              backgroundColor: pt.primaryColor,
                              color: pt.accentColor,
                            }}
                          >
                            {pt.monogram}
                          </span>
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-xs font-semibold truncate">
                              {pt.name}
                            </span>
                            {pt.stockingCount > 1 && (
                              <span
                                className={`text-[10px] font-mono-tabular font-semibold shrink-0 ${
                                  active ? 'text-[#e9d8a6]' : 'text-[#9b2226]'
                                }`}
                              >
                                ×{pt.stockingCount}
                              </span>
                            )}
                          </div>
                          <p
                            className={`text-[11px] truncate ${
                              active ? 'text-[#cfe0d5]' : 'text-[#57635a]'
                            }`}
                          >
                            {pt.locationLabel}
                            {wishCount > 0 ? ` · ${wishCount} wishes` : ''}
                          </p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </aside>
          ) : (
            <button
              type="button"
              onClick={() => setDirectoryOpen(true)}
              className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#faf6ed]/92 backdrop-blur-md border border-[#d6c8b0] text-xs font-semibold text-[#16241c] hover:bg-[#faf6ed] shadow-lg cursor-pointer"
            >
              <ChevronRight className="w-4 h-4 text-[#9b2226]" />
              <span>Stockings ({filteredPoints.length})</span>
            </button>
          )}
        </div>
      )}

      {/* Selected Stocking Point Inspector Card */}
      {selectedPoint && (
        <div
          className={`pointer-events-auto absolute z-20 rounded-2xl bg-[#faf6ed]/96 backdrop-blur-md border border-[#d6c8b0] text-[#16241c] shadow-2xl p-4 space-y-3 ${
            compactAdminMode
              ? 'bottom-3 left-3 right-3 sm:left-auto sm:w-[360px]'
              : 'bottom-4 right-3 left-3 sm:left-auto sm:w-[370px]'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {selectedPoint.photoUrl ? (
                <img
                  src={selectedPoint.photoUrl}
                  alt={selectedPoint.name}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-2xl object-cover border-2 border-[#d4c6ae] shrink-0"
                />
              ) : (
                <StockingAvatar
                  primaryColor={selectedPoint.primaryColor}
                  accentColor={selectedPoint.accentColor}
                  cuffColor="#faf5eb"
                  knitStyle={selectedPoint.knitStyle}
                  monogram={selectedPoint.monogram}
                  size={44}
                />
              )}

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-lg font-display font-semibold text-[#16241c] truncate">
                    {selectedPoint.name}
                  </h3>
                  <span
                    className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase"
                    style={{
                      backgroundColor: selectedPoint.primaryColor,
                      color: selectedPoint.accentColor,
                    }}
                  >
                    {selectedPoint.monogram}
                  </span>
                </div>
                <p className="text-xs text-[#7f1d1d] flex items-center gap-1 truncate">
                  <MapPin className="w-3 h-3 shrink-0" />
                  <span className="truncate">{selectedPoint.locationLabel}</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedPointId(null)}
              aria-label="Close location details"
              className="p-1 rounded-lg text-[#5d6960] hover:text-[#16241c] hover:bg-[#e8decb] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-[#3b473e]">
            {selectedPoint.ageOrVibe} ·{' '}
            <span className="font-mono-tabular font-semibold text-[#1b4332]">
              ${selectedPoint.budgetCap} cap
            </span>
            {' · '}
            <span className="font-mono-tabular">
              {selectedPoint.stockingCount} stocking
              {selectedPoint.stockingCount === 1 ? '' : 's'}
            </span>
          </p>

          {selectedPoint.hobbies.length > 0 && (
            <p className="text-[11px] text-[#57635a] truncate">
              Hobbies: {selectedPoint.hobbies.join(' · ')}
            </p>
          )}

          {selectedPoint.participantId && onFocusStockingInMantel && (
            <button
              type="button"
              onClick={() => onFocusStockingInMantel(selectedPoint.participantId!)}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#1b4332] text-[#faf5eb] hover:bg-[#143326] transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#e9d8a6]" />
              <span>Open in 3D Mantel</span>
            </button>
          )}

          {selectedPoint.kind === 'community' && (
            <div className="pt-2.5 border-t border-[#e5dac6] space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-[#7f1d1d]">
                <span className="flex items-center gap-1.5">
                  <Gift className="w-3.5 h-3.5" />
                  <span>Holiday Wishes ({selectedOwnerWishes.length})</span>
                </span>
              </div>

              {selectedOwnerWishes.length === 0 ? (
                <p className="text-[11px] italic text-[#636f66]">
                  No public wishes posted yet.
                </p>
              ) : (
                <ul className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                  {selectedOwnerWishes.map((wish) => {
                    const isOwner = wish.ownerUid === account.uid;
                    const noticedByMe = wish.noticedByUid === account.uid;
                    const canNotice = !isOwner && (!wish.noticedByUid || noticedByMe);

                    return (
                      <li
                        key={wish.id}
                        className="p-2 rounded-lg bg-[#f3ecde] border border-[#e2d6c1] flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-[#16241c] truncate">
                            {wish.title}
                          </p>
                          <p className="text-[10px] text-[#57635a] font-mono-tabular">
                            ${wish.estimatedPrice} · {wish.category}
                            {wish.gifted
                              ? ' · Gifted'
                              : wish.noticedBy
                              ? ` · Noticed by ${wish.noticedBy}`
                              : ''}
                          </p>
                        </div>

                        {onToggleNotice && canNotice && !wish.gifted && (
                          <button
                            type="button"
                            disabled={busyWishId === wish.id}
                            onClick={async () => {
                              setBusyWishId(wish.id);
                              try {
                                await onToggleNotice(wish);
                              } finally {
                                setBusyWishId(null);
                              }
                            }}
                            className={`px-2 py-1 rounded-md text-[10px] font-semibold shrink-0 cursor-pointer ${
                              noticedByMe
                                ? 'bg-[#e8decb] text-[#3b473e]'
                                : 'bg-[#9b2226] text-[#faf5eb] hover:bg-[#7f1d1d]'
                            }`}
                          >
                            {noticedByMe ? 'Unnotice' : 'Notice'}
                          </button>
                        )}

                        {onToggleGifted && (noticedByMe || isOwner) && (
                          <button
                            type="button"
                            disabled={busyWishId === wish.id}
                            onClick={async () => {
                              setBusyWishId(wish.id);
                              try {
                                await onToggleGifted(wish);
                              } finally {
                                setBusyWishId(null);
                              }
                            }}
                            className="px-2 py-1 rounded-md text-[10px] font-semibold bg-[#1b4332] text-[#faf5eb] hover:bg-[#143326] shrink-0 cursor-pointer"
                          >
                            {wish.gifted ? 'Gifted ✓' : 'Gift'}
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
