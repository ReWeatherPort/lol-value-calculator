import React, { useEffect, useState } from 'react';
import { fetchChampionData, getChampionImageUrl } from '../api/ddragon';
import {
  computeChampionBaseStatsAtLevel,
  computeChampionPowerIndex,
} from '../utils/championPower';

// 簡化：這裡先用列表 + 基本數值顯示，你可以之後加圖表套件（Chart.js / ECharts）來做雷達圖。

type Props = {
  version: string;
};

type ChampionRaw = {
  id: string;
  key: string;
  name: string;
  title: string;
  tags: string[];
  stats: any;
  image: { full: string };
};

const ChampionEfficiencyPage: React.FC<Props> = ({ version }) => {
  const [champions, setChampions] = useState<ChampionRaw[]>([]);
  const [level, setLevel] = useState<number>(11);
  const [search, setSearch] = useState<string>('');

  useEffect(() => {
    const load = async () => {
      const raw = await fetchChampionData(version);
      const data = raw.data as Record<string, ChampionRaw>;
      setChampions(Object.values(data));
    };
    load();
  }, [version]);

  const filtered = champions
    .filter((c) =>
      search.trim()
        ? c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.id.toLowerCase().includes(search.toLowerCase())
        : true,
    )
    .map((c) => {
      const baseStats = {
        hp: c.stats.hp,
        hpperlevel: c.stats.hpperlevel,
        attackdamage: c.stats.attackdamage,
        attackdamageperlevel: c.stats.attackdamageperlevel,
        armor: c.stats.armor,
        armorperlevel: c.stats.armorperlevel,
        spellblock: c.stats.spellblock,
        spellblockperlevel: c.stats.spellblockperlevel,
        movespeed: c.stats.movespeed,
      };
      const computed = computeChampionBaseStatsAtLevel(baseStats, level);
      const powerIndex = computeChampionPowerIndex({
        hp: computed.hp,
        ad: computed.ad,
        armor: computed.armor,
        mr: computed.mr,
        ms: computed.ms,
      });
      return { champion: c, computed, powerIndex };
    })
    .sort((a, b) => b.powerIndex - a.powerIndex);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">英雄數值效率</h1>
          <p className="text-sm text-slate-400">
            以等級與基礎屬性計算出簡化的戰力指數，方便比較不同英雄在指定等級的大致強度。
          </p>
        </div>
        <div className="flex items-center gap-3">
          <input
            className="px-3 py-1.5 rounded bg-slate-800 text-sm text-slate-100 border border-slate-700"
            placeholder="搜尋英雄名稱或 ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="flex items-center gap-2 text-sm">
            <span className="text-slate-400">等級</span>
            <input
              type="number"
              min={1}
              max={18}
              value={level}
              onChange={(e) => setLevel(Number(e.target.value))}
              className="w-16 px-2 py-1 rounded bg-slate-800 border border-slate-700 text-slate-100 text-xs"
            />
          </div>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map(({ champion, computed, powerIndex }) => (
          <div
            key={champion.id}
            className="border border-slate-800 rounded-lg p-3 bg-slate-950/60 hover:border-indigo-500 transition"
          >
            <div className="flex items-center gap-3">
              <img
                src={getChampionImageUrl(version, champion.image.full)}
                alt={champion.name}
                className="w-10 h-10 rounded border border-slate-700"
              />
              <div>
                <div className="text-sm font-semibold">
                  {champion.name}
                </div>
                <div className="text-xs text-slate-400">
                  {champion.title}
                </div>
                <div className="text-xs text-slate-500">
                  {champion.tags.join(' / ')}
                </div>
              </div>
            </div>
            <div className="mt-2 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-400">戰力指數</span>
                <span className="font-semibold text-emerald-400">
                  {powerIndex.toFixed(1)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">生命</span>
                <span>{computed.hp.toFixed(0)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">攻擊力</span>
                <span>{computed.ad.toFixed(1)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">護甲 / 魔抗</span>
                <span>
                  {computed.armor.toFixed(1)} / {computed.mr.toFixed(1)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">移動速度</span>
                <span>{computed.ms.toFixed(0)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChampionEfficiencyPage;
