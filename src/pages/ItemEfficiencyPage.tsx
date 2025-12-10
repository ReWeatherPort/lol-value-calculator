import React, { useEffect, useMemo, useState } from 'react';
import { fetchItemData } from '../api/ddragon';
import { calculateItemEfficiency } from '../utils/itemEfficiency';
import { getWeightsByRole } from '../config/rolePresets';
import {
  shouldShowItem,
  filterItems,
  getAllItemTags,
  getAllStatTypes,
  getPriceRange,
} from '../utils/itemFilters';
import {
  getUserPreferences,
  toggleFavoriteItem,
  saveUserPreferences,
  getCachedItemData,
  cacheItemData,
} from '../utils/storage';
import RoleSelector from '../components/RoleSelector/RoleSelector';
import ItemFiltersPanel from '../components/ItemFilters/ItemFiltersPanel';
import ItemCard from '../components/ItemCard/ItemCard';
import type { DDragonItem, Role, ItemFilters, ItemWithEfficiency } from '../types';

type Props = {
  version: string;
};

const ItemEfficiencyPage: React.FC<Props> = ({ version }) => {
  const [items, setItems] = useState<Record<string, DDragonItem>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedRole, setSelectedRole] = useState<Role>('all');
  const [sortBy, setSortBy] = useState<'efficiency' | 'price' | 'name'>('efficiency');
  const [preferences, setPreferences] = useState(getUserPreferences());
  
  const [filters, setFilters] = useState<ItemFilters>({
    roles: ['all'],
    tags: [],
    stats: [],
    priceRange: [0, 10000],
    searchText: '',
    mythicOnly: false,
    legendaryOnly: false,
    bootsOnly: false,
    purchasableOnly: true,
    map11Only: true,
  });

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const raw = await fetchItemData(version);
        const data = raw.data as Record<string, DDragonItem>;
        const list = Object.entries(data).map(([id, item]) => ({ id, item }));
        setItems(list);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [version]);

  const computed = useMemo(() => {
    return items
      .map(({ id, item }) => {
        const { theoreticalGold, actualGold, efficiency } = calculateItemEfficiency(
          item.stats,
          item.gold.total,
          DEFAULT_PRICE_TABLE,
        );
        return {
          id,
          item,
          theoreticalGold,
          actualGold,
          efficiency,
        };
      })
      .filter((row) => {
        const keyword = search.trim();
        const passName = keyword
          ? row.item.name.toLowerCase().includes(keyword.toLowerCase())
          : true;
        const passEff = row.efficiency >= minEfficiency;
        return passName && passEff;
      })
      .sort((a, b) => b.efficiency - a.efficiency);
  }, [items, search, minEfficiency]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <div>
          <h1 className="text-xl font-semibold">裝備金錢效率</h1>
          <p className="text-sm text-slate-400">
            依照自訂屬性單價，估算每件裝備的理論價值與金錢效率（{'>'} 1 代表超值）。
          </p>
        </div>
        <div className="flex gap-3 items-center">
          <input
            className="px-3 py-1.5 rounded bg-slate-800 text-sm text-slate-100 border border-slate-700"
            placeholder="搜尋裝備名稱..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="flex items-center gap-2 text-sm">
            <span className="text-slate-400">最低效率</span>
            <input
              type="number"
              step={0.05}
              min={0}
              max={2}
              value={minEfficiency}
              onChange={(e) => setMinEfficiency(Number(e.target.value))}
              className="w-20 px-2 py-1 rounded bg-slate-800 border border-slate-700 text-slate-100 text-xs"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-slate-300">載入裝備資料中...</div>
      ) : (
        <div className="overflow-auto border border-slate-800 rounded-lg">
          <table className="min-w-full text-xs">
            <thead className="bg-slate-900/80">
              <tr>
                <th className="px-3 py-2 text-left font-medium text-slate-300">
                  裝備
                </th>
                <th className="px-3 py-2 text-left font-medium text-slate-300">
                  總價
                </th>
                <th className="px-3 py-2 text-left font-medium text-slate-300">
                  理論價值
                </th>
                <th className="px-3 py-2 text-left font-medium text-slate-300">
                  金錢效率
                </th>
                <th className="px-3 py-2 text-left font-medium text-slate-300">
                  類型
                </th>
              </tr>
            </thead>
            <tbody>
              {computed.map((row) => (
                <tr
                  key={row.id}
                  className="border-t border-slate-800 hover:bg-slate-900/60"
                >
                  <td className="px-3 py-2 flex items-center gap-2">
                    <img
                      src={getItemImageUrl(version, row.id)}
                      alt={row.item.name}
                      className="w-7 h-7 rounded border border-slate-700"
                    />
                    <div className="flex flex-col">
                      <span className="text-slate-100">{row.item.name}</span>
                      <span className="text-slate-500">
                        ID: {row.id}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-2 text-slate-200">
                    {row.actualGold.toFixed(0)}
                  </td>
                  <td className="px-3 py-2 text-slate-200">
                    {row.theoreticalGold.toFixed(0)}
                  </td>
                  <td className="px-3 py-2 text-slate-200">
                    <div className="flex items-center gap-2">
                      <span>{(row.efficiency * 100).toFixed(0)}%</span>
                      <div className="flex-1 h-1.5 bg-slate-800 rounded">
                        <div
                          className={`h-full rounded ${
                            row.efficiency >= 1
                              ? 'bg-emerald-500'
                              : row.efficiency >= 0.9
                              ? 'bg-yellow-500'
                              : 'bg-red-500'
                          }`}
                          style={{
                            width: `${Math.min(row.efficiency * 100, 200)}%`,
                          }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2 text-slate-300">
                    {row.item.tags?.join(', ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ItemEfficiencyPage;
