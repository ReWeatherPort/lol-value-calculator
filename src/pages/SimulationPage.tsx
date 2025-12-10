import React from 'react';

type Props = {
  version: string;
};

// TODO：未來可以整合英雄 + 裝備資料，疊加 stats 再重算戰力指數。
// 這裡先放 placeholder，讓整體架構完整。

const SimulationPage: React.FC<Props> = () => {
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-semibold">英雄 + 裝備模擬（開發中）</h1>
      <p className="text-sm text-slate-400">
        這個頁面預計提供：選擇英雄與裝備組合，計算最終屬性與戰力指數，方便比較不同出裝。
      </p>
    </div>
  );
};

export default SimulationPage;
