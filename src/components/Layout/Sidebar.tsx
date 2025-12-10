import React from 'react';
import type { AppMode } from '../../App';

// 左側選單：切換不同分析模式

type Props = {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
};

const Sidebar: React.FC<Props> = ({ mode, onModeChange }) => {
  const menuItems: { key: AppMode; label: string }[] = [
    { key: 'item', label: '裝備金錢效率' },
    { key: 'champion', label: '英雄數值效率' },
    { key: 'simulation', label: '英雄 + 裝備模擬' },
  ];

  return (
    <aside className="w-56 border-r border-slate-800 bg-slate-950/70">
      <nav className="p-3 space-y-1">
        {menuItems.map((item) => (
          <button
            key={item.key}
            onClick={() => onModeChange(item.key)}
            className={`w-full text-left px-3 py-2 rounded text-sm transition ${
              mode === item.key
                ? 'bg-indigo-600 text-white'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
