import React, { useEffect, useState } from 'react';
import { fetchLatestVersion } from './api/ddragon';
import Header from './components/Layout/Header';
import Sidebar from './components/Layout/Sidebar';
import EnhancedItemEfficiencyPage from './pages/EnhancedItemEfficiencyPage';
import ChampionEfficiencyPage from './pages/ChampionEfficiencyPage';
import SimulationPage from './pages/SimulationPage';

// App 全域狀態：目前版本、目前模式（裝備效率 / 英雄效率 / 模擬）

export type AppMode = 'item' | 'champion' | 'simulation';

const App: React.FC = () => {
  const [version, setVersion] = useState<string>('');
  const [mode, setMode] = useState<AppMode>('item');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    // 首次載入時自動取得最新版本
    const init = async () => {
      try {
        setLoading(true);
        const v = await fetchLatestVersion();
        setVersion(v);
      } catch (err: any) {
        setError(err?.message ?? '初始化失敗');
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const renderPage = () => {
    if (!version) return null;
    if (mode === 'item') return <EnhancedItemEfficiencyPage version={version} />;
    if (mode === 'champion') return <ChampionEfficiencyPage version={version} />;
    return <SimulationPage version={version} />;
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header version={version} />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar mode={mode} onModeChange={setMode} />
        <main className="flex-1 bg-slate-900 p-4 overflow-auto">
          {loading && (
            <div className="text-slate-300">載入最新版本資料中...</div>
          )}
          {error && <div className="text-red-400">{error}</div>}
          {!loading && !error && renderPage()}
        </main>
      </div>
    </div>
  );
};

export default App;
