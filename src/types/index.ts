// 核心類型定義

export type Role = 'top' | 'jungle' | 'mid' | 'adc' | 'support' | 'all';

export type Locale = 'zh_TW' | 'en_US' | 'zh_CN' | 'ja_JP' | 'ko_KR';

export interface StatWeights {
  FlatHPPoolMod: number;
  FlatMPPoolMod: number;
  FlatPhysicalDamageMod: number;
  FlatMagicDamageMod: number;
  FlatArmorMod: number;
  FlatSpellBlockMod: number;
  PercentAttackSpeedMod: number;
  FlatMovementSpeedMod: number;
  PercentMovementSpeedMod: number;
  FlatCritChanceMod: number;
  PercentLifeStealMod: number;
  FlatMagicPenetration: number;
  FlatArmorPenetration: number;
  FlatHPRegenMod: number;
  PercentCooldownMod: number;
}

export interface RolePreset {
  role: Role;
  label: string;
  icon: string;
  weights: Partial<StatWeights>;
  description: string;
}

export interface ItemFilters {
  roles: Role[];
  tags: string[];
  stats: string[];
  priceRange: [number, number];
  searchText: string;
  mythicOnly: boolean;
  legendaryOnly: boolean;
  bootsOnly: boolean;
  purchasableOnly: boolean;
  map11Only: boolean;
}

export interface DDragonItem {
  name: string;
  description: string;
  plaintext: string;
  gold: {
    base: number;
    total: number;
    sell: number;
    purchasable: boolean;
  };
  tags: string[];
  stats: Record<string, number>;
  depth?: number;
  from?: string[];
  into?: string[];
  maps?: Record<string, boolean>;
  requiredChampion?: string;
  requiredAlly?: string;
  image: {
    full: string;
    sprite: string;
    group: string;
  };
}

export interface ComputedStats {
  hp: number;
  mp: number;
  ad: number;
  ap: number;
  armor: number;
  mr: number;
  attackSpeed: number;
  moveSpeed: number;
  crit: number;
  lifesteal: number;
  abilityHaste: number;
  armorPen: number;
  magicPen: number;
  hpRegen: number;
}

export interface Build {
  id: string;
  name: string;
  role: Role;
  items: string[];
  totalGold: number;
  totalStats: ComputedStats;
  efficiency: number;
  createdAt: number;
}

export interface UserPreferences {
  favoriteItems: string[];
  favoriteBuilds: Build[];
  defaultRole: Role;
  locale: Locale;
  preferredPatch: string;
}

export interface ItemWithEfficiency {
  id: string;
  item: DDragonItem;
  theoreticalGold: number;
  actualGold: number;
  efficiency: number;
  isFavorite: boolean;
}
