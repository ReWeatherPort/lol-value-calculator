# LoL Patch 數值分析器

自動抓取 Riot Data Dragon 靜態資料並計算裝備／英雄的數值效率。

## 功能特色

- **裝備金錢效率分析**：依照自訂屬性單價，估算每件裝備的理論價值與金錢效率
- **英雄數值效率分析**：以等級與基礎屬性計算出簡化的戰力指數
- **英雄 + 裝備模擬**：（開發中）選擇英雄與裝備組合，計算最終屬性

## 技術棧

- React 18 + TypeScript
- Vite
- Tailwind CSS
- Riot Data Dragon API

## 快速開始

### 安裝依賴

```bash
npm install
```

### 開發模式

```bash
npm run dev
```

### 建構專案

```bash
npm run build
```

### 部署到 GitHub Pages

```bash
npm run deploy
```

## 專案結構

```
lol_value_calculator/
├── src/
│   ├── api/          # Data Dragon API 整合
│   ├── utils/        # 計算工具（裝備效率、英雄戰力）
│   ├── components/   # React 元件
│   ├── pages/        # 頁面元件
│   ├── styles/       # 全域樣式
│   ├── App.tsx       # 主應用元件
│   └── main.tsx      # 應用入口
├── index.html
├── vite.config.mts
└── package.json
```

## 授權

MIT
