// 出裝計算工具

import type { DDragonItem, ComputedStats, Build, Role } from '../types';
import { calculateItemEfficiency } from './itemEfficiency';
import { getWeightsByRole } from '../config/rolePresets';

/**
 * 計算裝備的總屬性
 */
export function computeTotalStats(items: DDragonItem[]): ComputedStats {
  const stats: ComputedStats = {
    hp: 0,
    mp: 0,
    ad: 0,
    ap: 0,
    armor: 0,
    mr: 0,
    attackSpeed: 0,
    moveSpeed: 0,
    crit: 0,
    lifesteal: 0,
    abilityHaste: 0,
    armorPen: 0,
    magicPen: 0,
    hpRegen: 0,
  };

  items.forEach((item) => {
    if (item.stats) {
      stats.hp += item.stats.FlatHPPoolMod || 0;
      stats.mp += item.stats.FlatMPPoolMod || 0;
      stats.ad += item.stats.FlatPhysicalDamageMod || 0;
      stats.ap += item.stats.FlatMagicDamageMod || 0;
      stats.armor += item.stats.FlatArmorMod || 0;
      stats.mr += item.stats.FlatSpellBlockMod || 0;
      stats.attackSpeed += item.stats.PercentAttackSpeedMod || 0;
      stats.moveSpeed += item.stats.FlatMovementSpeedMod || 0;
      stats.crit += item.stats.FlatCritChanceMod || 0;
      stats.lifesteal += item.stats.PercentLifeStealMod || 0;
      stats.abilityHaste += item.stats.PercentCooldownMod || 0;
      stats.armorPen += item.stats.FlatArmorPenetration || 0;
      stats.magicPen += item.stats.FlatMagicPenetration || 0;
      stats.hpRegen += item.stats.FlatHPRegenMod || 0;
    }
  });

  return stats;
}

/**
 * 計算出裝組合的總金幣
 */
export function computeTotalGold(items: DDragonItem[]): number {
  return items.reduce((sum, item) => sum + item.gold.total, 0);
}

/**
 * 計算出裝組合的金錢效率
 */
export function computeBuildEfficiency(
  items: DDragonItem[],
  role: Role
): number {
  const weights = getWeightsByRole(role);
  let totalTheoreticalValue = 0;
  let totalActualCost = 0;

  items.forEach((item) => {
    const { theoreticalGold, actualGold } = calculateItemEfficiency(
      item.stats,
      item.gold.total,
      weights as any
    );
    totalTheoreticalValue += theoreticalGold;
    totalActualCost += actualGold;
  });

  return totalActualCost > 0 ? totalTheoreticalValue / totalActualCost : 0;
}

/**
 * 創建出裝組合
 */
export function createBuild(
  name: string,
  role: Role,
  itemIds: string[],
  itemsData: Record<string, DDragonItem>
): Build {
  const items = itemIds
    .map((id) => itemsData[id])
    .filter((item) => item !== undefined);

  const totalStats = computeTotalStats(items);
  const totalGold = computeTotalGold(items);
  const efficiency = computeBuildEfficiency(items, role);

  return {
    id: `build_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    name,
    role,
    items: itemIds,
    totalGold,
    totalStats,
    efficiency,
    createdAt: Date.now(),
  };
}

/**
 * 比較兩個出裝組合
 */
export function compareBuilds(build1: Build, build2: Build) {
  const statDiff: Partial<ComputedStats> = {};
  
  (Object.keys(build1.totalStats) as Array<keyof ComputedStats>).forEach((key) => {
    statDiff[key] = build2.totalStats[key] - build1.totalStats[key];
  });

  return {
    goldDiff: build2.totalGold - build1.totalGold,
    efficiencyDiff: build2.efficiency - build1.efficiency,
    statDiff,
  };
}

/**
 * 格式化屬性顯示
 */
export function formatStat(stat: keyof ComputedStats, value: number): string {
  const statLabels: Record<keyof ComputedStats, string> = {
    hp: '生命值',
    mp: '法力值',
    ad: '攻擊力',
    ap: '法術強度',
    armor: '護甲',
    mr: '魔法抗性',
    attackSpeed: '攻擊速度',
    moveSpeed: '移動速度',
    crit: '暴擊率',
    lifesteal: '生命竊取',
    abilityHaste: '技能加速',
    armorPen: '護甲穿透',
    magicPen: '法術穿透',
    hpRegen: '生命回復',
  };

  const label = statLabels[stat] || stat;

  // 百分比屬性
  if (
    stat === 'attackSpeed' ||
    stat === 'crit' ||
    stat === 'lifesteal'
  ) {
    return `${label}: ${(value * 100).toFixed(1)}%`;
  }

  // 整數屬性
  return `${label}: ${value.toFixed(0)}`;
}

/**
 * 驗證出裝組合（檢查是否有重複的唯一裝備等）
 */
export function validateBuild(
  itemIds: string[],
  itemsData: Record<string, DDragonItem>
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  // 檢查神話裝備數量（最多一個）
  const mythicCount = itemIds.filter((id) => {
    const item = itemsData[id];
    return item?.description?.includes('神話');
  }).length;

  if (mythicCount > 1) {
    errors.push('只能裝備一件神話裝備');
  }

  // 檢查鞋子數量（最多一雙）
  const bootsCount = itemIds.filter((id) => {
    const item = itemsData[id];
    return item?.tags?.includes('Boots');
  }).length;

  if (bootsCount > 1) {
    errors.push('只能裝備一雙鞋子');
  }

  // 檢查裝備欄位數量（最多6個）
  if (itemIds.length > 6) {
    errors.push('最多只能裝備 6 件裝備');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
