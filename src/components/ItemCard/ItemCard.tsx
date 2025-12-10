import React from 'react';
import type { ItemWithEfficiency, Role } from '../../types';
import { getItemImageUrl } from '../../api/ddragon';

type Props = {
  item: ItemWithEfficiency;
  version: string;
  role: Role;
  onToggleFavorite: (itemId: string) => void;
  onSelect?: (itemId: string) => void;
  isSelected?: boolean;
};

const ItemCard: React.FC<Props> = ({
  item,
  version,
  role,
  onToggleFavorite,
  onSelect,
  isSelected = false,
}) => {
  const efficiencyPercent = (item.efficiency * 100).toFixed(0);
  const efficiencyColor =
    item.efficiency >= 1
      ? 'text-emerald-400'
      : item.efficiency >= 0.9
      ? 'text-yellow-400'
      : 'text-red-400';

  const hasStats = item.item.stats && Object.keys(item.item.stats).length > 0;

  return (
    <div
      className={`
        relative bg-slate-900/60 border rounded-lg p-3 
        hover:border-indigo-500 transition-all duration-200 cursor-pointer
        ${isSelected ? 'border-indigo-500 ring-2 ring-indigo-500/50' : 'border-slate-800'}
      `}
      onClick={() => onSelect?.(item.id)}
    >
      {/* 最愛按鈕 */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggleFavorite(item.id);
        }}
        className="absolute top-2 right-2 text-lg hover:scale-110 transition-transform z-10"
      >
        {item.isFavorite ? '⭐' : '☆'}
      </button>

      {/* 裝備圖片和名稱 */}
      <div className="flex items-start gap-3 mb-2">
        <div className="relative">
          <img
            src={getItemImageUrl(version, item.id)}
            alt={item.item.name}
            className="w-12 h-12 rounded border border-slate-700"
          />
          {item.item.gold.total > 0 && (
            <div className="absolute -bottom-1 -right-1 bg-yellow-600 text-white text-xs px-1 rounded">
              {item.item.gold.total}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-slate-100 truncate">
            {item.item.name}
          </h4>
          <p className="text-xs text-slate-400 line-clamp-2">
            {item.item.plaintext || '無描述'}
          </p>
        </div>
      </div>

      {/* 標籤 */}
      {item.item.tags && item.item.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {item.item.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="px-1.5 py-0.5 bg-slate-800 text-slate-400 text-xs rounded"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* 金錢效率 */}
      {hasStats && (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">金錢效率</span>
            <span className={`font-semibold ${efficiencyColor}`}>
              {efficiencyPercent}%
            </span>
          </div>
          <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all ${
                item.efficiency >= 1
                  ? 'bg-emerald-500'
                  : item.efficiency >= 0.9
                  ? 'bg-yellow-500'
                  : 'bg-red-500'
              }`}
              style={{ width: `${Math.min(item.efficiency * 100, 100)}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500">理論: {item.theoreticalGold.toFixed(0)}</span>
            <span className="text-slate-500">實際: {item.actualGold.toFixed(0)}</span>
          </div>
        </div>
      )}

      {/* 主要屬性顯示 */}
      {hasStats && (
        <div className="mt-2 pt-2 border-t border-slate-800 text-xs text-slate-400 space-y-0.5">
          {item.item.stats.FlatPhysicalDamageMod && (
            <div>⚔️ 攻擊力 +{item.item.stats.FlatPhysicalDamageMod}</div>
          )}
          {item.item.stats.FlatMagicDamageMod && (
            <div>✨ 法術強度 +{item.item.stats.FlatMagicDamageMod}</div>
          )}
          {item.item.stats.FlatHPPoolMod && (
            <div>❤️ 生命值 +{item.item.stats.FlatHPPoolMod}</div>
          )}
          {item.item.stats.PercentAttackSpeedMod && (
            <div>⚡ 攻速 +{(item.item.stats.PercentAttackSpeedMod * 100).toFixed(0)}%</div>
          )}
        </div>
      )}
    </div>
  );
};

export default ItemCard;
