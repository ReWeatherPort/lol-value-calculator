// 裝備過濾邏輯

import type { DDragonItem, ItemFilters, Role } from '../types';
import { TAG_TO_ROLES } from '../config/rolePresets';

/**
 * 檢查裝備是否可以在召喚師峽谷使用
 */
export function isMap11Item(item: DDragonItem): boolean {
  // 如果沒有 maps 屬性，預設為可用
  if (!item.maps) return true;
  
  // 檢查是否在地圖 11 (召喚師峽谷) 可用
  return item.maps['11'] === true || item.maps['11'] === undefined;
}

/**
 * 檢查裝備是否可購買
 */
export function isPurchasableItem(item: DDragonItem): boolean {
  return item.gold.purchasable !== false && item.gold.total > 0;
}

/**
 * 過濾掉特殊裝備（綁定英雄、需要隊友等）
 */
export function isNormalItem(item: DDragonItem): boolean {
  return !item.requiredChampion && !item.requiredAlly;
}

/**
 * 檢查裝備是否應該顯示（基本過濾）
 */
export function shouldShowItem(item: DDragonItem): boolean {
  return (
    isMap11Item(item) &&
    isPurchasableItem(item) &&
    isNormalItem(item)
  );
}

/**
 * 根據角色過濾裝備
 */
export function filterItemsByRole(
  items: [string, DDragonItem][],
  role: Role
): [string, DDragonItem][] {
  if (role === 'all') return items;

  return items.filter(([_, item]) => {
    // 檢查裝備標籤是否符合角色
    const itemTags = item.tags || [];
    
    for (const tag of itemTags) {
      const suitableRoles = TAG_TO_ROLES[tag] || [];
      if (suitableRoles.includes(role) || suitableRoles.includes('all')) {
        return true;
      }
    }
    
    // 如果沒有標籤匹配，保留基礎裝備和鞋子
    if (itemTags.includes('Boots') || itemTags.includes('Trinket')) {
      return true;
    }
    
    return false;
  });
}

/**
 * 根據過濾器過濾裝備
 */
export function filterItems(
  items: [string, DDragonItem][],
  filters: ItemFilters
): [string, DDragonItem][] {
  return items.filter(([id, item]) => {
    // 基本過濾：地圖和可購買性
    if (filters.map11Only && !isMap11Item(item)) return false;
    if (filters.purchasableOnly && !isPurchasableItem(item)) return false;

    // 搜尋文字過濾
    if (filters.searchText) {
      const searchLower = filters.searchText.toLowerCase();
      const nameMatch = item.name.toLowerCase().includes(searchLower);
      const descMatch = item.plaintext?.toLowerCase().includes(searchLower);
      if (!nameMatch && !descMatch) return false;
    }

    // 價格範圍過濾
    const [minPrice, maxPrice] = filters.priceRange;
    if (item.gold.total < minPrice || item.gold.total > maxPrice) {
      return false;
    }

    // 裝備類型過濾
    if (filters.mythicOnly && !item.description.includes('神話')) {
      return false;
    }
    if (filters.legendaryOnly && !item.description.includes('傳說')) {
      return false;
    }
    if (filters.bootsOnly && !item.tags.includes('Boots')) {
      return false;
    }

    // 標籤過濾
    if (filters.tags.length > 0) {
      const hasTag = filters.tags.some((tag) => item.tags.includes(tag));
      if (!hasTag) return false;
    }

    // 屬性過濾
    if (filters.stats.length > 0) {
      const hasRequestedStat = filters.stats.some((stat) => {
        return item.stats && item.stats[stat] && item.stats[stat] > 0;
      });
      if (!hasRequestedStat) return false;
    }

    return true;
  });
}

/**
 * 獲取所有可用的裝備標籤
 */
export function getAllItemTags(items: Record<string, DDragonItem>): string[] {
  const tagsSet = new Set<string>();
  
  Object.values(items).forEach((item) => {
    if (shouldShowItem(item)) {
      item.tags?.forEach((tag) => tagsSet.add(tag));
    }
  });
  
  return Array.from(tagsSet).sort();
}

/**
 * 獲取所有可用的屬性類型
 */
export function getAllStatTypes(items: Record<string, DDragonItem>): string[] {
  const statsSet = new Set<string>();
  
  Object.values(items).forEach((item) => {
    if (shouldShowItem(item) && item.stats) {
      Object.keys(item.stats).forEach((stat) => {
        if (item.stats[stat] > 0) {
          statsSet.add(stat);
        }
      });
    }
  });
  
  return Array.from(statsSet).sort();
}

/**
 * 獲取價格範圍
 */
export function getPriceRange(items: Record<string, DDragonItem>): [number, number] {
  let min = Infinity;
  let max = 0;
  
  Object.values(items).forEach((item) => {
    if (shouldShowItem(item)) {
      const price = item.gold.total;
      if (price > 0 && price < min) min = price;
      if (price > max) max = price;
    }
  });
  
  return [min === Infinity ? 0 : min, max];
}
