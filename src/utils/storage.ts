// localStorage 持久化工具

import type { UserPreferences, Build } from '../types';

const STORAGE_KEYS = {
  FAVORITES: 'lol_calc_favorites',
  BUILDS: 'lol_calc_builds',
  PREFERENCES: 'lol_calc_preferences',
  CACHE_ITEMS: 'lol_calc_cache_items',
  CACHE_VERSION: 'lol_calc_cache_version',
  CACHE_TIMESTAMP: 'lol_calc_cache_timestamp',
} as const;

const CACHE_DURATION = 1000 * 60 * 60 * 24; // 24 小時

/**
 * 獲取用戶偏好設定
 */
export function getUserPreferences(): UserPreferences {
  const stored = localStorage.getItem(STORAGE_KEYS.PREFERENCES);
  
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return getDefaultPreferences();
    }
  }
  
  return getDefaultPreferences();
}

/**
 * 保存用戶偏好設定
 */
export function saveUserPreferences(prefs: UserPreferences): void {
  localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(prefs));
}

/**
 * 獲取預設偏好設定
 */
function getDefaultPreferences(): UserPreferences {
  return {
    favoriteItems: [],
    favoriteBuilds: [],
    defaultRole: 'all',
    locale: 'zh_TW',
    preferredPatch: '',
  };
}

/**
 * 添加最愛裝備
 */
export function addFavoriteItem(itemId: string): void {
  const prefs = getUserPreferences();
  if (!prefs.favoriteItems.includes(itemId)) {
    prefs.favoriteItems.push(itemId);
    saveUserPreferences(prefs);
  }
}

/**
 * 移除最愛裝備
 */
export function removeFavoriteItem(itemId: string): void {
  const prefs = getUserPreferences();
  prefs.favoriteItems = prefs.favoriteItems.filter((id) => id !== itemId);
  saveUserPreferences(prefs);
}

/**
 * 切換最愛裝備
 */
export function toggleFavoriteItem(itemId: string): boolean {
  const prefs = getUserPreferences();
  const isFavorite = prefs.favoriteItems.includes(itemId);
  
  if (isFavorite) {
    removeFavoriteItem(itemId);
  } else {
    addFavoriteItem(itemId);
  }
  
  return !isFavorite;
}

/**
 * 保存出裝組合
 */
export function saveBuild(build: Build): void {
  const prefs = getUserPreferences();
  const existingIndex = prefs.favoriteBuilds.findIndex((b) => b.id === build.id);
  
  if (existingIndex >= 0) {
    prefs.favoriteBuilds[existingIndex] = build;
  } else {
    prefs.favoriteBuilds.push(build);
  }
  
  saveUserPreferences(prefs);
}

/**
 * 刪除出裝組合
 */
export function deleteBuild(buildId: string): void {
  const prefs = getUserPreferences();
  prefs.favoriteBuilds = prefs.favoriteBuilds.filter((b) => b.id !== buildId);
  saveUserPreferences(prefs);
}

/**
 * 獲取所有出裝組合
 */
export function getAllBuilds(): Build[] {
  const prefs = getUserPreferences();
  return prefs.favoriteBuilds;
}

/**
 * 緩存裝備數據
 */
export function cacheItemData(version: string, data: any): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CACHE_VERSION, version);
    localStorage.setItem(STORAGE_KEYS.CACHE_ITEMS, JSON.stringify(data));
    localStorage.setItem(STORAGE_KEYS.CACHE_TIMESTAMP, Date.now().toString());
  } catch (err) {
    console.warn('Failed to cache item data:', err);
  }
}

/**
 * 獲取緩存的裝備數據
 */
export function getCachedItemData(version: string): any | null {
  try {
    const cachedVersion = localStorage.getItem(STORAGE_KEYS.CACHE_VERSION);
    const cachedTimestamp = localStorage.getItem(STORAGE_KEYS.CACHE_TIMESTAMP);
    
    if (cachedVersion !== version) return null;
    
    if (cachedTimestamp) {
      const timestamp = parseInt(cachedTimestamp, 10);
      const now = Date.now();
      if (now - timestamp > CACHE_DURATION) {
        clearItemCache();
        return null;
      }
    }
    
    const cached = localStorage.getItem(STORAGE_KEYS.CACHE_ITEMS);
    return cached ? JSON.parse(cached) : null;
  } catch {
    return null;
  }
}

/**
 * 清除裝備緩存
 */
export function clearItemCache(): void {
  localStorage.removeItem(STORAGE_KEYS.CACHE_VERSION);
  localStorage.removeItem(STORAGE_KEYS.CACHE_ITEMS);
  localStorage.removeItem(STORAGE_KEYS.CACHE_TIMESTAMP);
}

/**
 * 生成分享 URL
 */
export function generateShareUrl(
  role: string,
  itemIds: string[],
  filters?: any
): string {
  const params = new URLSearchParams();
  
  if (role !== 'all') params.set('role', role);
  if (itemIds.length > 0) params.set('items', itemIds.join(','));
  if (filters) params.set('filters', btoa(JSON.stringify(filters)));
  
  const url = new URL(window.location.href);
  url.search = params.toString();
  
  return url.toString();
}

/**
 * 從 URL 解析分享參數
 */
export function parseShareUrl(): {
  role?: string;
  itemIds?: string[];
  filters?: any;
} {
  const params = new URLSearchParams(window.location.search);
  
  const role = params.get('role') || undefined;
  const itemsStr = params.get('items');
  const filtersStr = params.get('filters');
  
  const itemIds = itemsStr ? itemsStr.split(',') : undefined;
  
  let filters;
  if (filtersStr) {
    try {
      filters = JSON.parse(atob(filtersStr));
    } catch {
      filters = undefined;
    }
  }
  
  return { role, itemIds, filters };
}
