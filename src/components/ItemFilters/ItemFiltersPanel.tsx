import React, { useState, useMemo } from 'react';
import type { ItemFilters } from '../../types';

type Props = {
  filters: ItemFilters;
  onFiltersChange: (filters: ItemFilters) => void;
  availableTags: string[];
  availableStats: string[];
  priceRange: [number, number];
};

const ItemFiltersPanel: React.FC<Props> = ({
  filters,
  onFiltersChange,
  availableTags,
  availableStats,
  priceRange,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const updateFilter = <K extends keyof ItemFilters>(
    key: K,
    value: ItemFilters[K]
  ) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const toggleTag = (tag: string) => {
    const newTags = filters.tags.includes(tag)
      ? filters.tags.filter((t) => t !== tag)
      : [...filters.tags, tag];
    updateFilter('tags', newTags);
  };

  const toggleStat = (stat: string) => {
    const newStats = filters.stats.includes(stat)
      ? filters.stats.filter((s) => s !== stat)
      : [...filters.stats, stat];
    updateFilter('stats', newStats);
  };

  const resetFilters = () => {
    onFiltersChange({
      roles: ['all'],
      tags: [],
      stats: [],
      priceRange: priceRange,
      searchText: '',
      mythicOnly: false,
      legendaryOnly: false,
      bootsOnly: false,
      purchasableOnly: true,
      map11Only: true,
    });
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.tags.length > 0) count++;
    if (filters.stats.length > 0) count++;
    if (filters.searchText) count++;
    if (filters.mythicOnly || filters.legendaryOnly || filters.bootsOnly) count++;
    if (
      filters.priceRange[0] !== priceRange[0] ||
      filters.priceRange[1] !== priceRange[1]
    ) {
      count++;
    }
    return count;
  }, [filters, priceRange]);

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-lg">
      <div className="flex items-center justify-between p-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-semibold text-slate-200">進階過濾</h3>
          {activeFilterCount > 0 && (
            <span className="px-2 py-1 text-xs bg-indigo-600 text-white rounded-full">
              {activeFilterCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {activeFilterCount > 0 && (
            <button
              onClick={resetFilters}
              className="px-3 py-1 text-xs text-slate-400 hover:text-slate-200 transition"
            >
              重置
            </button>
          )}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-slate-400 hover:text-slate-200 transition"
          >
            {isExpanded ? '▲' : '▼'}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="p-4 space-y-4">
          {/* 搜尋框 */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2">
              搜尋裝備
            </label>
            <input
              type="text"
              value={filters.searchText}
              onChange={(e) => updateFilter('searchText', e.target.value)}
              placeholder="輸入裝備名稱..."
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* 價格範圍 */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2">
              價格範圍：{filters.priceRange[0]} - {filters.priceRange[1]} 金幣
            </label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={priceRange[0]}
                max={priceRange[1]}
                value={filters.priceRange[0]}
                onChange={(e) =>
                  updateFilter('priceRange', [
                    Number(e.target.value),
                    filters.priceRange[1],
                  ])
                }
                className="flex-1"
              />
              <input
                type="range"
                min={priceRange[0]}
                max={priceRange[1]}
                value={filters.priceRange[1]}
                onChange={(e) =>
                  updateFilter('priceRange', [
                    filters.priceRange[0],
                    Number(e.target.value),
                  ])
                }
                className="flex-1"
              />
            </div>
          </div>

          {/* 裝備類型 */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2">
              裝備類型
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => updateFilter('mythicOnly', !filters.mythicOnly)}
                className={`px-3 py-1.5 text-xs rounded transition ${
                  filters.mythicOnly
                    ? 'bg-purple-600 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                神話裝備
              </button>
              <button
                onClick={() => updateFilter('legendaryOnly', !filters.legendaryOnly)}
                className={`px-3 py-1.5 text-xs rounded transition ${
                  filters.legendaryOnly
                    ? 'bg-orange-600 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                傳說裝備
              </button>
              <button
                onClick={() => updateFilter('bootsOnly', !filters.bootsOnly)}
                className={`px-3 py-1.5 text-xs rounded transition ${
                  filters.bootsOnly
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                鞋子
              </button>
            </div>
          </div>

          {/* 標籤過濾 */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2">
              裝備標籤
            </label>
            <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
              {availableTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={`px-2.5 py-1 text-xs rounded transition ${
                    filters.tags.includes(tag)
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* 屬性過濾 */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2">
              需要的屬性
            </label>
            <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
              {availableStats.slice(0, 15).map((stat) => (
                <button
                  key={stat}
                  onClick={() => toggleStat(stat)}
                  className={`px-2.5 py-1 text-xs rounded transition ${
                    filters.stats.includes(stat)
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  {stat.replace('Flat', '').replace('Mod', '').replace('Percent', '%')}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ItemFiltersPanel;
