// 裝備金錢效率計算工具
// 說明：依據自訂的屬性單價表，計算裝備的理論價值與金錢效率百分比。

export type ItemStats = {
  FlatHPPoolMod?: number;
  FlatMPPoolMod?: number;
  FlatPhysicalDamageMod?: number;
  FlatMagicDamageMod?: number;
  FlatArmorMod?: number;
  FlatSpellBlockMod?: number;
  PercentAttackSpeedMod?: number;
  FlatMovementSpeedMod?: number;
  PercentMovementSpeedMod?: number;
  FlatCritChanceMod?: number;
  FlatHPPoolModPerLevel?: number;
  // 可依實際需要再補其他欄位
};

export type PriceTable = {
  [key: string]: number;
};

// 預設屬性單價表（示意用，可依你自己理解調整）
export const DEFAULT_PRICE_TABLE: PriceTable = {
  FlatHPPoolMod: 2.5, // 每 1 生命值 約 2.5 金
  FlatMPPoolMod: 1.5,
  FlatPhysicalDamageMod: 35, // 每 1 AD 約 35 金
  FlatMagicDamageMod: 21.75, // 每 1 AP 約 21.75 金
  FlatArmorMod: 20,
  FlatSpellBlockMod: 20,
  PercentAttackSpeedMod: 30, // 每 1% 攻速 約 30 金
  FlatMovementSpeedMod: 12,
  PercentMovementSpeedMod: 40,
  FlatCritChanceMod: 40,
};

export function calculateItemEfficiency(
  stats: ItemStats,
  actualGold: number,
  priceTable: PriceTable = DEFAULT_PRICE_TABLE,
) {
  // 計算總理論價值（理論金額）
  let theoreticalGold = 0;

  for (const key in stats) {
    const value = (stats as any)[key];
    if (typeof value !== 'number') continue;
    const unitPrice = priceTable[key] ?? 0;
    theoreticalGold += value * unitPrice;
  }

  // 避免除以零
  if (!actualGold || actualGold <= 0) {
    return {
      theoreticalGold,
      actualGold,
      efficiency: 0,
    };
  }

  const efficiency = theoreticalGold / actualGold; // > 1 代表超值

  return {
    theoreticalGold,
    actualGold,
    efficiency,
  };
}
