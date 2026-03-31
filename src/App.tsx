import { useState } from 'react';
import Navbar from './components/Navbar';
import QueriesTab from './components/QueriesTab';
import AnalyticsTab from './components/AnalyticsTab';
import DataSourcesTab from './components/DataSourcesTab';

export type TabType = 'data-sources' | 'queries' | 'analytics';

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('queries');

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 font-sans">
      {/* Navigation Bar */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      {/* Main Content Area */}
      <main className="flex-1 flex overflow-hidden">
        {activeTab === 'data-sources' && <DataSourcesTab />}
        {activeTab === 'queries' && <QueriesTab />}
        {activeTab === 'analytics' && <AnalyticsTab />}
      </main>
    </div>
  );
}

export default App;
