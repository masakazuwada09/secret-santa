import { KnitStyle } from '../types';

export const STANDARD_PROMPTS = [
  'Favorite nostalgic candy',
  'Something cozy',
  'A weird little gadget I need',
  'Desk / travel micro-treat',
] as const;

export const KNIT_SWATCHES = [
  { label: 'Cranberry & Cream', primary: '#9b2226', accent: '#e9d8a6' },
  { label: 'Evergreen & Gold', primary: '#1b4332', accent: '#d4a338' },
  { label: 'Midnight & Holly', primary: '#1e3a5f', accent: '#c93b3b' },
  { label: 'Burgundy & Brass', primary: '#7f1d1d', accent: '#c9a227' },
] as const;

export const KNIT_STYLES: ReadonlyArray<{ value: KnitStyle; label: string }> = [
  { value: 'fair-isle', label: 'Fair Isle' },
  { value: 'cable', label: 'Cable Knit' },
  { value: 'stripe', label: 'Striped' },
  { value: 'ribbed', label: 'Ribbed' },
];

export const DEFAULT_CUFF_COLOR = '#faf5eb';
