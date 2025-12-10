// 角色預設權重配置

import type { RolePreset, StatWeights } from '../types';

// 基礎屬性單價（作為基準）
export const BASE_STAT_PRICES: StatWeights = {
  FlatHPPoolMod: 2.67,
  FlatMPPoolMod: 1.4,
  FlatPhysicalDamageMod: 35,
  FlatMagicDamageMod: 21.75,
  FlatArmorMod: 20,
  FlatSpellBlockMod: 18,
  PercentAttackSpeedMod: 25,
  FlatMovementSpeedMod: 12,
  PercentMovementSpeedMod: 39.5,
  FlatCritChanceMod: 40,
  PercentLifeStealMod: 27.5,
  FlatMagicPenetration: 31.11,
  FlatArmorPenetration: 35,
  FlatHPRegenMod: 3,
  PercentCooldownMod: 26.67,
};

// 角色預設配置
export const ROLE_PRESETS: RolePreset[] = [
  {
    role: 'all',
    label: '全部',
    icon: '🌐',
    description: '顯示所有裝備，使用基礎權重',
    weights: BASE_STAT_PRICES,
  },
  {
    role: 'top',
    label: '上路',
    icon: '🛡️',
    description: '戰士/坦克：優先生命、護甲、魔防',
    weights: {
      FlatHPPoolMod: 3.2,
      FlatPhysicalDamageMod: 38,
      FlatArmorMod: 25,
      FlatSpellBlockMod: 22,
      PercentAttackSpeedMod: 20,
      FlatCritChanceMod: 30,
      FlatHPRegenMod: 5,
      PercentCooldownMod: 28,
    },
  },
  {
    role: 'jungle',
    label: '打野',
    icon: '🌲',
    description: '打野：平衡輸出與坦度',
    weights: {
      FlatHPPoolMod: 2.8,
      FlatPhysicalDamageMod: 36,
      FlatArmorMod: 22,
      PercentAttackSpeedMod: 28,
      FlatMovementSpeedMod: 15,
      PercentCooldownMod: 30,
      FlatCritChanceMod: 35,
    },
  },
  {
    role: 'mid',
    label: '中路',
    icon: '⚡',
    description: '法師：優先法術強度、技能加速',
    weights: {
      FlatMagicDamageMod: 25,
      FlatMPPoolMod: 2,
      PercentCooldownMod: 32,
      FlatMagicPenetration: 35,
      FlatHPPoolMod: 2.5,
      FlatSpellBlockMod: 20,
    },
  },
  {
    role: 'adc',
    label: 'ADC',
    icon: '🏹',
    description: 'AD射手：優先攻擊力、攻速、暴擊',
    weights: {
      FlatPhysicalDamageMod: 40,
      PercentAttackSpeedMod: 32,
      FlatCritChanceMod: 45,
      PercentLifeStealMod: 30,
      FlatArmorPenetration: 38,
      FlatMovementSpeedMod: 14,
    },
  },
  {
    role: 'support',
    label: '輔助',
    icon: '💚',
    description: '輔助：優先生命、技能加速、控場',
    weights: {
      FlatHPPoolMod: 3.5,
      FlatMPPoolMod: 2.5,
      FlatArmorMod: 24,
      FlatSpellBlockMod: 24,
      PercentCooldownMod: 35,
      FlatHPRegenMod: 6,
      FlatMovementSpeedMod: 16,
    },
  },
];

// 根據角色獲取權重
export function getWeightsByRole(role: Role): Partial<StatWeights> {
  const preset = ROLE_PRESETS.find((p) => p.role === role);
  return preset?.weights || BASE_STAT_PRICES;
}

// 裝備標籤到角色的映射（用於自動推薦）
export const TAG_TO_ROLES: Record<string, Role[]> = {
  Damage: ['top', 'jungle', 'mid', 'adc'],
  CriticalStrike: ['adc', 'top'],
  AttackSpeed: ['adc', 'jungle', 'top'],
  LifeSteal: ['adc', 'top'],
  SpellDamage: ['mid', 'support'],
  Mana: ['mid', 'support'],
  ManaRegen: ['mid', 'support'],
  Armor: ['top', 'jungle', 'support'],
  SpellBlock: ['top', 'mid', 'support'],
  Health: ['top', 'jungle', 'support'],
  HealthRegen: ['top', 'support'],
  Boots: ['all'],
  Jungle: ['jungle'],
  Trinket: [],
  Consumable: ['all'],
  Lane: ['top', 'mid', 'adc'],
  Support: ['support'],
};
