// 英雄戰力指數計算（簡化版）

export type ChampionStats = {
  hp: number;
  hpperlevel: number;
  attackdamage: number;
  attackdamageperlevel: number;
  armor: number;
  armorperlevel: number;
  spellblock: number;
  spellblockperlevel: number;
  movespeed: number;
};

// 給定等級計算英雄的基礎數值
export function computeChampionBaseStatsAtLevel(
  base: ChampionStats,
  level: number,
) {
  const lv = Math.max(1, Math.min(level, 18));

  const hp = base.hp + base.hpperlevel * (lv - 1);
  const ad = base.attackdamage + base.attackdamageperlevel * (lv - 1);
  const armor = base.armor + base.armorperlevel * (lv - 1);
  const mr = base.spellblock + base.spellblockperlevel * (lv - 1);
  const ms = base.movespeed;

  return { hp, ad, armor, mr, ms };
}

// 簡單戰力指數：給每個屬性一個權重，算出一個數值方便比較
export function computeChampionPowerIndex(stats: {
  hp: number;
  ad: number;
  armor: number;
  mr: number;
  ms: number;
}) {
  const weightHp = 0.02;
  const weightAd = 1.0;
  const weightArmor = 0.5;
  const weightMr = 0.5;
  const weightMs = 0.2;

  const index =
    stats.hp * weightHp +
    stats.ad * weightAd +
    stats.armor * weightArmor +
    stats.mr * weightMr +
    stats.ms * weightMs;

  return index;
}
