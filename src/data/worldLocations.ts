export interface WorldCityLocation {
  label: string;
  lat: number;
  lng: number;
  region: string;
}

export const WORLD_CITY_PRESETS: ReadonlyArray<WorldCityLocation> = [
  { label: 'Rovaniemi, Finland (Santa Village)', lat: 66.5039, lng: 25.7294, region: 'Europe' },
  { label: 'Manila, Philippines', lat: 14.5995, lng: 120.9842, region: 'Asia' },
  { label: 'Tokyo, Japan', lat: 35.6762, lng: 139.6503, region: 'Asia' },
  { label: 'Seoul, South Korea', lat: 37.5665, lng: 126.978, region: 'Asia' },
  { label: 'Singapore', lat: 1.3521, lng: 103.8198, region: 'Asia' },
  { label: 'Taipei, Taiwan', lat: 25.033, lng: 121.5654, region: 'Asia' },
  { label: 'Bangkok, Thailand', lat: 13.7563, lng: 100.5018, region: 'Asia' },
  { label: 'Jakarta, Indonesia', lat: -6.2088, lng: 106.8456, region: 'Asia' },
  { label: 'Mumbai, India', lat: 19.076, lng: 72.8777, region: 'Asia' },
  { label: 'Bengaluru, India', lat: 12.9716, lng: 77.5946, region: 'Asia' },
  { label: 'Dubai, UAE', lat: 25.2048, lng: 55.2708, region: 'Middle East' },
  { label: 'Sydney, Australia', lat: -33.8688, lng: 151.2093, region: 'Oceania' },
  { label: 'Melbourne, Australia', lat: -37.8136, lng: 144.9631, region: 'Oceania' },
  { label: 'Auckland, New Zealand', lat: -36.8485, lng: 174.7633, region: 'Oceania' },
  { label: 'London, UK', lat: 51.5072, lng: -0.1276, region: 'Europe' },
  { label: 'Paris, France', lat: 48.8566, lng: 2.3522, region: 'Europe' },
  { label: 'Berlin, Germany', lat: 52.52, lng: 13.405, region: 'Europe' },
  { label: 'Amsterdam, Netherlands', lat: 52.3676, lng: 4.9041, region: 'Europe' },
  { label: 'Madrid, Spain', lat: 40.4168, lng: -3.7038, region: 'Europe' },
  { label: 'Rome, Italy', lat: 41.9028, lng: 12.4964, region: 'Europe' },
  { label: 'Zurich, Switzerland', lat: 47.3769, lng: 8.5417, region: 'Europe' },
  { label: 'Stockholm, Sweden', lat: 59.3293, lng: 18.0686, region: 'Europe' },
  { label: 'Reykjavik, Iceland', lat: 64.1466, lng: -21.9426, region: 'Europe' },
  { label: 'New York, USA', lat: 40.7128, lng: -74.006, region: 'Americas' },
  { label: 'San Francisco, USA', lat: 37.7749, lng: -122.4194, region: 'Americas' },
  { label: 'Los Angeles, USA', lat: 34.0522, lng: -118.2437, region: 'Americas' },
  { label: 'Seattle, USA', lat: 47.6062, lng: -122.3321, region: 'Americas' },
  { label: 'Chicago, USA', lat: 41.8781, lng: -87.6298, region: 'Americas' },
  { label: 'Austin, USA', lat: 30.2672, lng: -97.7431, region: 'Americas' },
  { label: 'Toronto, Canada', lat: 43.6532, lng: -79.3832, region: 'Americas' },
  { label: 'Vancouver, Canada', lat: 49.2827, lng: -123.1207, region: 'Americas' },
  { label: 'Mexico City, Mexico', lat: 19.4326, lng: -99.1332, region: 'Americas' },
  { label: 'Sao Paulo, Brazil', lat: -23.5505, lng: -46.6333, region: 'Americas' },
  { label: 'Buenos Aires, Argentina', lat: -34.6037, lng: -58.3816, region: 'Americas' },
  { label: 'Cape Town, South Africa', lat: -33.9249, lng: 18.4241, region: 'Africa' },
  { label: 'Cairo, Egypt', lat: 30.0444, lng: 31.2357, region: 'Africa' },
  { label: 'Nairobi, Kenya', lat: -1.2921, lng: 36.8219, region: 'Africa' },
];

const TIMEZONE_TO_CITY: Record<string, { label: string; lat: number; lng: number }> = {
  'Asia/Manila': { label: 'Manila, Philippines', lat: 14.5995, lng: 120.9842 },
  'Asia/Tokyo': { label: 'Tokyo, Japan', lat: 35.6762, lng: 139.6503 },
  'Asia/Seoul': { label: 'Seoul, South Korea', lat: 37.5665, lng: 126.978 },
  'Asia/Singapore': { label: 'Singapore', lat: 1.3521, lng: 103.8198 },
  'Asia/Taipei': { label: 'Taipei, Taiwan', lat: 25.033, lng: 121.5654 },
  'Asia/Hong_Kong': { label: 'Hong Kong', lat: 22.3193, lng: 114.1694 },
  'Asia/Bangkok': { label: 'Bangkok, Thailand', lat: 13.7563, lng: 100.5018 },
  'Asia/Ho_Chi_Minh': { label: 'Ho Chi Minh City, Vietnam', lat: 10.8231, lng: 106.6297 },
  'Asia/Jakarta': { label: 'Jakarta, Indonesia', lat: -6.2088, lng: 106.8456 },
  'Asia/Kuala_Lumpur': { label: 'Kuala Lumpur, Malaysia', lat: 3.139, lng: 101.6869 },
  'Asia/Kolkata': { label: 'Bengaluru, India', lat: 12.9716, lng: 77.5946 },
  'Asia/Calcutta': { label: 'Mumbai, India', lat: 19.076, lng: 72.8777 },
  'Asia/Dubai': { label: 'Dubai, UAE', lat: 25.2048, lng: 55.2708 },
  'Asia/Shanghai': { label: 'Shanghai, China', lat: 31.2304, lng: 121.4737 },
  'Australia/Sydney': { label: 'Sydney, Australia', lat: -33.8688, lng: 151.2093 },
  'Australia/Melbourne': { label: 'Melbourne, Australia', lat: -37.8136, lng: 144.9631 },
  'Australia/Brisbane': { label: 'Brisbane, Australia', lat: -27.4698, lng: 153.0251 },
  'Australia/Perth': { label: 'Perth, Australia', lat: -31.9505, lng: 115.8605 },
  'Pacific/Auckland': { label: 'Auckland, New Zealand', lat: -36.8485, lng: 174.7633 },
  'Pacific/Honolulu': { label: 'Honolulu, USA', lat: 21.3069, lng: -157.8583 },
  'Europe/London': { label: 'London, UK', lat: 51.5072, lng: -0.1276 },
  'Europe/Dublin': { label: 'Dublin, Ireland', lat: 53.3498, lng: -6.2603 },
  'Europe/Paris': { label: 'Paris, France', lat: 48.8566, lng: 2.3522 },
  'Europe/Berlin': { label: 'Berlin, Germany', lat: 52.52, lng: 13.405 },
  'Europe/Amsterdam': { label: 'Amsterdam, Netherlands', lat: 52.3676, lng: 4.9041 },
  'Europe/Madrid': { label: 'Madrid, Spain', lat: 40.4168, lng: -3.7038 },
  'Europe/Rome': { label: 'Rome, Italy', lat: 41.9028, lng: 12.4964 },
  'Europe/Zurich': { label: 'Zurich, Switzerland', lat: 47.3769, lng: 8.5417 },
  'Europe/Stockholm': { label: 'Stockholm, Sweden', lat: 59.3293, lng: 18.0686 },
  'Europe/Helsinki': { label: 'Helsinki, Finland', lat: 60.1699, lng: 24.9384 },
  'Europe/Oslo': { label: 'Oslo, Norway', lat: 59.9139, lng: 10.7522 },
  'Atlantic/Reykjavik': { label: 'Reykjavik, Iceland', lat: 64.1466, lng: -21.9426 },
  'America/New_York': { label: 'New York, USA', lat: 40.7128, lng: -74.006 },
  'America/Detroit': { label: 'Detroit, USA', lat: 42.3314, lng: -83.0458 },
  'America/Chicago': { label: 'Chicago, USA', lat: 41.8781, lng: -87.6298 },
  'America/Denver': { label: 'Denver, USA', lat: 39.7392, lng: -104.9903 },
  'America/Phoenix': { label: 'Phoenix, USA', lat: 33.4484, lng: -112.074 },
  'America/Los_Angeles': { label: 'San Francisco, USA', lat: 37.7749, lng: -122.4194 },
  'America/Vancouver': { label: 'Vancouver, Canada', lat: 49.2827, lng: -123.1207 },
  'America/Toronto': { label: 'Toronto, Canada', lat: 43.6532, lng: -79.3832 },
  'America/Montreal': { label: 'Montreal, Canada', lat: 45.5017, lng: -73.5673 },
  'America/Mexico_City': { label: 'Mexico City, Mexico', lat: 19.4326, lng: -99.1332 },
  'America/Bogota': { label: 'Bogota, Colombia', lat: 4.711, lng: -74.0721 },
  'America/Lima': { label: 'Lima, Peru', lat: -12.0464, lng: -77.0428 },
  'America/Sao_Paulo': { label: 'Sao Paulo, Brazil', lat: -23.5505, lng: -46.6333 },
  'America/Argentina/Buenos_Aires': { label: 'Buenos Aires, Argentina', lat: -34.6037, lng: -58.3816 },
  'Africa/Johannesburg': { label: 'Cape Town, South Africa', lat: -33.9249, lng: 18.4241 },
  'Africa/Cairo': { label: 'Cairo, Egypt', lat: 30.0444, lng: 31.2357 },
  'Africa/Nairobi': { label: 'Nairobi, Kenya', lat: -1.2921, lng: 36.8219 },
};

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

/**
 * Adds a small deterministic metro-area jitter so multiple stockings
 * in the same city remain individually clickable without exposing exact locations.
 */
export function applyDeterministicJitter(
  lat: number,
  lng: number,
  seedId: string
): { lat: number; lng: number } {
  const h = hashString(seedId || 'elf');
  const angle = ((h % 360) * Math.PI) / 180;
  const radius = 0.04 + ((h % 100) / 100) * 0.14; // ~4km to 18km spread
  const nextLat = Math.max(-85, Math.min(85, lat + Math.sin(angle) * radius));
  const nextLng = Math.max(-179.5, Math.min(179.5, lng + Math.cos(angle) * radius));
  return {
    lat: Math.round(nextLat * 10000) / 10000,
    lng: Math.round(nextLng * 10000) / 10000,
  };
}

export function resolveDefaultLocationForBrowser(seedId = 'elf'): {
  locationLabel: string;
  lat: number;
  lng: number;
} {
  let tz = '';
  try {
    tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch {
    tz = '';
  }

  let base = TIMEZONE_TO_CITY[tz];

  if (!base && tz.includes('/')) {
    const cityPart = tz.split('/').pop()?.replace(/_/g, ' ').toLowerCase() || '';
    const matchedPreset = WORLD_CITY_PRESETS.find((c) =>
      c.label.toLowerCase().includes(cityPart)
    );
    if (matchedPreset) {
      base = { label: matchedPreset.label, lat: matchedPreset.lat, lng: matchedPreset.lng };
    }
  }

  if (!base) {
    // Fallback cleanly using UTC offset
    const offsetHours = -new Date().getTimezoneOffset() / 60;
    if (offsetHours >= 7.5 && offsetHours <= 9.5) {
      base = { label: 'Manila, Philippines', lat: 14.5995, lng: 120.9842 };
    } else if (offsetHours >= 9.5) {
      base = { label: 'Sydney, Australia', lat: -33.8688, lng: 151.2093 };
    } else if (offsetHours >= 0 && offsetHours <= 3) {
      base = { label: 'London, UK', lat: 51.5072, lng: -0.1276 };
    } else if (offsetHours <= -6.5) {
      base = { label: 'San Francisco, USA', lat: 37.7749, lng: -122.4194 };
    } else if (offsetHours < 0) {
      base = { label: 'New York, USA', lat: 40.7128, lng: -74.006 };
    } else {
      base = { label: 'Rovaniemi, Finland (Santa Village)', lat: 66.5039, lng: 25.7294 };
    }
  }

  const coords = applyDeterministicJitter(base.lat, base.lng, seedId);
  return {
    locationLabel: base.label,
    lat: coords.lat,
    lng: coords.lng,
  };
}

export function getFallbackLocationForProfile(uid: string): {
  locationLabel: string;
  lat: number;
  lng: number;
} {
  const h = hashString(uid || 'fallback');
  const city = WORLD_CITY_PRESETS[h % WORLD_CITY_PRESETS.length];
  const coords = applyDeterministicJitter(city.lat, city.lng, uid);
  return {
    locationLabel: city.label,
    lat: coords.lat,
    lng: coords.lng,
  };
}

const COUNTRY_TO_CODE: Record<string, { code: string; name: string }> = {
  finland: { code: 'FI', name: 'Finland' },
  philippines: { code: 'PH', name: 'Philippines' },
  japan: { code: 'JP', name: 'Japan' },
  'south korea': { code: 'KR', name: 'South Korea' },
  korea: { code: 'KR', name: 'South Korea' },
  singapore: { code: 'SG', name: 'Singapore' },
  taiwan: { code: 'TW', name: 'Taiwan' },
  thailand: { code: 'TH', name: 'Thailand' },
  indonesia: { code: 'ID', name: 'Indonesia' },
  india: { code: 'IN', name: 'India' },
  uae: { code: 'AE', name: 'UAE' },
  australia: { code: 'AU', name: 'Australia' },
  'new zealand': { code: 'NZ', name: 'New Zealand' },
  uk: { code: 'GB', name: 'UK' },
  'united kingdom': { code: 'GB', name: 'UK' },
  france: { code: 'FR', name: 'France' },
  germany: { code: 'DE', name: 'Germany' },
  netherlands: { code: 'NL', name: 'Netherlands' },
  spain: { code: 'ES', name: 'Spain' },
  italy: { code: 'IT', name: 'Italy' },
  switzerland: { code: 'CH', name: 'Switzerland' },
  sweden: { code: 'SE', name: 'Sweden' },
  iceland: { code: 'IS', name: 'Iceland' },
  usa: { code: 'US', name: 'USA' },
  'united states': { code: 'US', name: 'USA' },
  canada: { code: 'CA', name: 'Canada' },
  mexico: { code: 'MX', name: 'Mexico' },
  brazil: { code: 'BR', name: 'Brazil' },
  argentina: { code: 'AR', name: 'Argentina' },
  'south africa': { code: 'ZA', name: 'South Africa' },
  egypt: { code: 'EG', name: 'Egypt' },
  kenya: { code: 'KE', name: 'Kenya' },
  'hong kong': { code: 'HK', name: 'Hong Kong' },
  vietnam: { code: 'VN', name: 'Vietnam' },
  malaysia: { code: 'MY', name: 'Malaysia' },
  china: { code: 'CN', name: 'China' },
  ireland: { code: 'IE', name: 'Ireland' },
  norway: { code: 'NO', name: 'Norway' },
  colombia: { code: 'CO', name: 'Colombia' },
  peru: { code: 'PE', name: 'Peru' },
};

export function extractCountryFromLocationLabel(label?: string): {
  code: string;
  country: string;
} {
  const cleaned = String(label || '')
    .replace(/\([^)]*\)/g, '')
    .trim();
  if (!cleaned) {
    return { code: 'GL', country: 'Global' };
  }
  const parts = cleaned.split(',').map((s) => s.trim()).filter(Boolean);
  const candidate = (parts[parts.length - 1] || cleaned).slice(0, 64);
  const mapped = COUNTRY_TO_CODE[candidate.toLowerCase()];
  if (mapped) {
    return { code: mapped.code, country: mapped.name };
  }
  const alphaOnly = candidate.replace(/[^a-zA-Z]/g, '').toUpperCase();
  const fallbackCode =
    alphaOnly.length >= 2 ? alphaOnly.slice(0, 2) : 'GL';
  return {
    code: fallbackCode,
    country: candidate.length >= 2 ? candidate : 'Global',
  };
}

export function resolveVisitorStatsContext(): {
  code: string;
  country: string;
  dateKey: string;
} {
  const loc = resolveDefaultLocationForBrowser('visitor-stat');
  const { code, country } = extractCountryFromLocationLabel(loc.locationLabel);
  const dateKey = new Date().toISOString().slice(0, 10);
  return { code, country, dateKey };
}

export function getCountryFlagEmoji(code: string): string {
  const upper = String(code || '').trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(upper) || upper === 'GL') return '🌍';
  return String.fromCodePoint(
    0x1f1e6 + (upper.charCodeAt(0) - 65),
    0x1f1e6 + (upper.charCodeAt(1) - 65)
  );
}
