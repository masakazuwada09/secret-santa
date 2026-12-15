export type BudgetCap = number;

export const BUDGET_PRESETS = [5, 10, 15, 20] as const;

export type KnitStyle = 'cable' | 'fair-isle' | 'stripe' | 'ribbed';

export type IdeaCategory =
  | 'Nostalgic Treat'
  | 'Cozy Essential'
  | 'Clever Gadget'
  | 'Desk & Travel'
  | 'Hobby Gem';

export interface VibePromptAnswer {
  id: string;
  prompt: string;
  answer: string;
  isCustom?: boolean;
}

export interface UserAccount {
  uid: string;
  email: string;
  displayName: string;
  photoUrl: string;
  ageOrVibe: string;
  hobbies: string[];
  budgetCap: BudgetCap;
  monogram: string;
  knitStyle: KnitStyle;
  primaryColor: string;
  accentColor: string;
  cuffColor: string;
}

export interface Participant {
  id: string;
  name: string;
  isYou: boolean;
  budgetCap: BudgetCap;
  ageOrVibe: string;
  hobbies: string[];
  monogram: string;
  knitStyle: KnitStyle;
  primaryColor: string;
  accentColor: string;
  cuffColor: string;
  vibePrompts: VibePromptAnswer[];
}

export interface StockingIdea {
  id: string;
  recipientId: string;
  title: string;
  estimatedPrice: number;
  category: IdeaCategory | string;
  vibeTag: string;
  addedBy: string;
  isSecretIdea: boolean;
  secretNote?: string;
  claimedBy: 'You' | 'Another Elf' | null;
  bought: boolean;
  searchQuery?: string;
}

export interface AiSuggestion {
  title: string;
  estimatedPrice: number;
  whyItFits: string;
  category: string;
  searchQuery: string;
}

export type CameraPreset = 'mantel' | 'focus' | 'detail';
