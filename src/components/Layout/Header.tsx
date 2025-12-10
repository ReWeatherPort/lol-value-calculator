import React from 'react';

// 頂部標頭：顯示專案名稱與目前使用的 Data Dragon 版本

type Props = {
  version: string;
};

const Header: React.FC<Props> = ({ version }) => {
  return (
    <header className="flex items-center justify-between px-6 py-3 border-b border-slate-800 bg-slate-950/80 backdrop-blur">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded bg-indigo-500 flex items-center justify-center text-sm font-bold">
          LoL
        </div>
        <div>
          <div className="text-lg font-semibold tracking-wide">
            LoL Patch 數值分析器
          </div>
          <div className="text-xs text-slate-400">
            自動抓取 Data Dragon 靜態資料並計算裝備／英雄的數值效率
          </div>
        </div>
      </div>
      <div className="text-xs text-slate-400">
        目前版本：{version || '載入中...'}
      </div>
    </header>
  );
};

export default Header;
