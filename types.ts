export enum AppTab {
  MainHall = 'MainHall',
  Offering = 'Offering',
  Temple = 'Temple',
  Rebirth = 'Rebirth',
  Sutras = 'Sutras',
}

export type Language = 'zh' | 'en';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
}

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  level: number;
  lifetimeMerit: number;
}

export interface GameState {
  merit: number;
  lifetimeMerit: number;
  karma: number;
  multiplier: number;
  level: number;
  templeStage: number;
  templeClicks: number;
  manualClicksTotal: number;
  comboCount: number;
  offeringType?: string;
  offeringBonus: number;
  offeringEndsAt?: string;
  wisdomRoot: number;
  rebirthCount: number;
  debuffUntil?: string;
  talentPoints: Record<string, number>;
  talentLevels: Record<string, number>;
  releaseCount: number;
  releaseCooldownUntil?: string;
  zenCount: number;
  zenCooldownUntil?: string;
  vowsLastAt?: string;
}

export interface GameContextType extends GameState {
  user: AuthUser | null;
  leaderboard: LeaderboardEntry[];
  refreshLeaderboard: () => Promise<void>;
  logout: () => void;
  performClick: () => Promise<void>;
  purchaseOffering: (type: string) => Promise<void>;
  buildTemple: () => Promise<void>;
  performRelease: (type: string) => Promise<void>;
  performZen: () => Promise<void>;
  performVows: (checked: number) => Promise<void>;
  performRebirth: () => Promise<void>;
  upgradeTalent: (tree: string) => Promise<void>;
  setTab: (tab: AppTab) => void;
  activeTab: AppTab;
  language: Language;
  setLanguage: (lang: Language) => void;
}
