// Data Dragon API 相關函式
// 說明：集中管理 Riot Data Dragon 的請求，方便未來維護與測試。

const DDRAGON_API_BASE = 'https://ddragon.leagueoflegends.com';

export async function fetchLatestVersion(): Promise<string> {
  // 取得 Data Dragon 最新版本號
  const res = await fetch(`${DDRAGON_API_BASE}/api/versions.json`);
  if (!res.ok) throw new Error('無法取得 Data Dragon 版本資訊');
  const versions: string[] = await res.json();
  // 一般情況下陣列第一個就是最新版本
  return versions[0];
}

export async function fetchItemData(version: string) {
  // 取得指定版本的裝備資料（繁體中文）
  const res = await fetch(
    `${DDRAGON_API_BASE}/cdn/${version}/data/zh_TW/item.json`,
  );
  if (!res.ok) throw new Error('無法取得裝備資料');
  return res.json();
}

export async function fetchChampionData(version: string) {
  // 取得指定版本的英雄資料（繁體中文）
  const res = await fetch(
    `${DDRAGON_API_BASE}/cdn/${version}/data/zh_TW/champion.json`,
  );
  if (!res.ok) throw new Error('無法取得英雄資料');
  return res.json();
}

// 取得裝備圖片 URL（可直接當 <img src> 使用）
export function getItemImageUrl(version: string, itemId: string) {
  return `${DDRAGON_API_BASE}/cdn/${version}/img/item/${itemId}.png`;
}

// 取得英雄頭像圖片 URL
export function getChampionImageUrl(version: string, championImageFull: string) {
  return `${DDRAGON_API_BASE}/cdn/${version}/img/champion/${championImageFull}`;
}
