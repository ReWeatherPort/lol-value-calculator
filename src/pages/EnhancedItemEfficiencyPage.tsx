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
  toggleFavoriteItem as storageToggleFavorite,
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

const EnhancedItemEfficiencyPage: React.FC<Props> = ({ version }) => {
  const [items, setItems] = useState<Record<string, DDragonItem>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedRole, setSelectedRole] = useState<Role>('all');
  const [sortBy, setSortBy] = useState<'efficiency' | 'price' | 'name'>('efficiency');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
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

  // 載入裝備資料
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        
        // 嘗試從緩存讀取
        const cached = getCachedItemData(version);
        if (cached) {
          setItems(cached.data);
          setLoading(false);
          return;
        }

        // 從 API 獲取
        const raw = await fetchItemData(version);
        const data = raw.data as Record<string, DDragonItem>;
        setItems(data);
        
        // 緩存數據
        cacheItemData(version, raw);
      } catch (err) {
        console.error('Failed to load items:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [version]);

  // 更新價格範圍
  useEffect(() => {
    if (Object.keys(items).length > 0) {
      const range = getPriceRange(items);
      setFilters((prev) => ({ ...prev, priceRange: range }));
    }
  }, [items]);

  // 可用標籤和屬性
  const availableTags = useMemo(() => getAllItemTags(items), [items]);
  const availableStats = useMemo(() => getAllStatTypes(items), [items]);

  // 計算裝備效率並過濾
  const computedItems = useMemo((): ItemWithEfficiency[] => {
    const weights = getWeightsByRole(selectedRole);
    
    // 先過濾基本條件
    const validItems = Object.entries(items).filter(([_, item]) =>
      shouldShowItem(item)
    );

    // 應用進階過濾
    const filteredItems = filterItems(validItems, filters);

    // 計算效率
    const withEfficiency = filteredItems.map(([id, item]) => {
      const { theoreticalGold, actualGold, efficiency } = calculateItemEfficiency(
        item.stats || {},
        item.gold.total,
        weights as any
      );

      return {
        id,
        item,
        theoreticalGold,
        actualGold,
        efficiency,
        isFavorite: preferences.favoriteItems.includes(id),
      };
    });

    // 排序
    return withEfficiency.sort((a, b) => {
      if (sortBy === 'efficiency') return b.efficiency - a.efficiency;
      if (sortBy === 'price') return b.actualGold - a.actualGold;
      if (sortBy === 'name') return a.item.name.localeCompare(b.item.name);
      return 0;
    });
  }, [items, selectedRole, filters, sortBy, preferences.favoriteItems]);

  // 切換最愛
  const handleToggleFavorite = (itemId: string) => {
    const newIsFavorite = storageToggleFavorite(itemId);
    const newPrefs = getUserPreferences();
    setPreferences(newPrefs);
  };

  // 角色變更
  const handleRoleChange = (role: Role) => {
    setSelectedRole(role);
    const prefs = getUserPreferences();
    prefs.defaultRole = role;
    saveUserPreferences(prefs);
  };

  return (
    <div className="space-y-4">
      {/* 角色選擇器 */}
      <RoleSelector selectedRole={selectedRole} onRoleChange={handleRoleChange} />

      {/* 標題和控制項 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">裝備金錢效率分析</h1>
          <p className="text-sm text-slate-400">
            根據角色權重計算裝備的理論價值與金錢效率（{'>'}1 代表超值）
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* 排序選擇 */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded text-sm text-slate-100"
          >
            <option value="efficiency">金錢效率</option>
            <option value="price">價格</option>
            <option value="name">名稱</option>
          </select>

          {/* 視圖切換 */}
          <div className="flex gap-1 bg-slate-800 rounded p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1 text-sm rounded transition ${
                viewMode === 'grid'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              🔲 網格
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1 text-sm rounded transition ${
                viewMode === 'table'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              📋 列表
            </button>
          </div>
        </div>
      </div>

      {/* 過濾面板 */}
      <ItemFiltersPanel
        filters={filters}
        onFiltersChange={setFilters}
        availableTags={availableTags}
        availableStats={availableStats}
        priceRange={getPriceRange(items)}
      />

      {/* 結果統計 */}
      <div className="flex items-center gap-4 text-sm text-slate-400">
        <span>顯示 {computedItems.length} 件裝備</span>
        {computedItems.length > 0 && (
          <>
            <span>•</span>
            <span>
              平均效率:{' '}
              {(
                (computedItems.reduce((sum, item) => sum + item.efficiency, 0) /
                  computedItems.length) *
                100
              ).toFixed(0)}
              %
            </span>
          </>
        )}
      </div>

      {/* 載入狀態 */}
      {loading ? (
        <div className="text-center py-12 text-slate-300">載入裝備資料中...</div>
      ) : (
        <>
          {/* 網格視圖 */}
          {viewMode === 'grid' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {computedItems.map((item) => (
                <ItemCard
                  key={item.id}
                  item={item}
                  version={version}
                  role={selectedRole}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>
          )}

          {/* 列表視圖 */}
          {viewMode === 'table' && (
            <div className="overflow-auto border border-slate-800 rounded-lg">
              <table className="min-w-full text-xs">
                <thead className="bg-slate-900/80 sticky top-0">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium text-slate-300">裝備</th>
                    <th className="px-3 py-2 text-left font-medium text-slate-300">價格</th>
                    <th className="px-3 py-2 text-left font-medium text-slate-300">理論價值</th>
                    <th className="px-3 py-2 text-left font-medium text-slate-300">金錢效率</th>
                    <th className="px-3 py-2 text-left font-medium text-slate-300">標籤</th>
                    <th className="px-3 py-2 text-center font-medium text-slate-300">最愛</th>
                  </tr>
                </thead>
                <tbody>
                  {computedItems.map((item) => (
                    <tr
                      key={item.id}
                      className="border-t border-slate-800 hover:bg-slate-900/60"
                    >
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          <span className="text-slate-100">{item.item.name}</span>
                        </div>
                      </td>
                      <td className="px-3 py-2 text-slate-200">
                        {item.actualGold.toFixed(0)}
                      </td>
                      <td className="px-3 py-2 text-slate-200">
                        {item.theoreticalGold.toFixed(0)}
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={
                              item.efficiency >= 1
                                ? 'text-emerald-400'
                                : item.efficiency >= 0.9
                                ? 'text-yellow-400'
                                : 'text-red-400'
                            }
                          >
                            {(item.efficiency * 100).toFixed(0)}%
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-2 text-slate-300">
                        {item.item.tags?.slice(0, 2).join(', ')}
                      </td>
                      <td className="px-3 py-2 text-center">
                        <button
                          onClick={() => handleToggleFavorite(item.id)}
                          className="hover:scale-110 transition-transform"
                        >
                          {item.isFavorite ? '⭐' : '☆'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 空狀態 */}
          {computedItems.length === 0 && !loading && (
            <div className="text-center py-12 text-slate-400">
              找不到符合條件的裝備，請調整過濾條件。
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default EnhancedItemEfficiencyPage;
