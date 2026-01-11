
import React, { useState, useCallback } from 'react';
import Dashboard from './components/Dashboard';
import Forecaster from './components/Forecaster';
import AIAssistant from './components/AIAssistant';
import CodeShowcase from './components/CodeShowcase';
import { MOCK_TRANSACTIONS, MOCK_CLUSTERS, MOCK_FORECAST } from './constants';
import { DataState, RetailTransaction } from './types';
import { askDataAgent } from './services/gemini';

type Tab = 'dashboard' | 'forecaster' | 'ai' | 'developer' | 'settings';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [dataState, setDataState] = useState<DataState>({
    transactions: MOCK_TRANSACTIONS,
    clusters: MOCK_CLUSTERS,
    forecast: MOCK_FORECAST,
    isMock: true
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split('\n');
      const headers = lines[0].split(',').map(h => h.trim());
      
      const parsed: RetailTransaction[] = lines.slice(1).filter(l => l.trim()).map(line => {
        const values = line.split(',');
        const entry: any = {};
        headers.forEach((h, i) => entry[h] = values[i]?.trim());
        
        return {
          InvoiceDate: entry.InvoiceDate || entry.Date || new Date().toISOString(),
          StockCode: entry.StockCode || 'N/A',
          Description: entry.Description || 'Item',
          Quantity: Number(entry.Quantity) || 0,
          Price: Number(entry.Price) || 0,
          CustomerID: entry.CustomerID || 'Guest',
          Country: entry.Country || 'Global',
          Category: entry.Category || 'General',
          TotalSales: (Number(entry.Quantity) || 0) * (Number(entry.Price) || 0)
        };
      });

      // Simple dummy logic to update clusters and forecast based on uploaded data count
      const newClusters = parsed.slice(0, 50).map((p, i) => ({
        customerID: p.CustomerID,
        recency: Math.floor(Math.random() * 100),
        frequency: Math.floor(Math.random() * 10) + 1,
        monetary: p.TotalSales * 10,
        cluster: i % 4
      }));

      setDataState({
        transactions: parsed,
        clusters: newClusters.length > 0 ? newClusters : MOCK_CLUSTERS,
        forecast: MOCK_FORECAST, // In a real app, you'd run Prophet here
        isMock: false,
        fileName: file.name
      });
      setActiveTab('dashboard');
    };
    reader.readAsText(file);
  };

  const resetToMock = () => {
    setDataState({
      transactions: MOCK_TRANSACTIONS,
      clusters: MOCK_CLUSTERS,
      forecast: MOCK_FORECAST,
      isMock: true
    });
  };

  return (
    <div className="min-h-screen flex flex-col text-slate-900 bg-slate-50">
      {/* Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="bg-slate-900 w-10 h-10 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div className="flex flex-col">
                <h1 className="text-lg font-extrabold leading-none tracking-tight">Retail Analytics <span className="text-blue-600">Pro</span></h1>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${dataState.isMock ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>
                    {dataState.isMock ? 'SYNTHETIC DATA' : dataState.fileName}
                  </span>
                </div>
              </div>
            </div>
            
            <nav className="hidden md:flex space-x-1">
              {[
                { id: 'dashboard', label: 'Dashboard', icon: 'M4 6h16M4 10h16M4 14h16M4 18h16' },
                { id: 'forecaster', label: 'Forecaster', icon: 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6' },
                { id: 'ai', label: 'AI Insights', icon: 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z' },
                { id: 'developer', label: 'Source Code', icon: 'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4' },
                { id: 'settings', label: 'Data Manager', icon: 'M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as Tab)}
                  className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all ${
                    activeTab === tab.id 
                      ? 'bg-slate-100 text-blue-600' 
                      : 'text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tab.icon} />
                  </svg>
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        {activeTab === 'dashboard' && <Dashboard transactions={dataState.transactions} clusters={dataState.clusters} />}
        {activeTab === 'forecaster' && <Forecaster forecastData={dataState.forecast} />}
        {activeTab === 'ai' && <AIAssistant transactions={dataState.transactions} />}
        {activeTab === 'developer' && <CodeShowcase />}
        
        {activeTab === 'settings' && (
          <div className="bg-white rounded-3xl p-10 border border-slate-200 shadow-xl max-w-2xl mx-auto text-center animate-in zoom-in duration-300">
            <h2 className="text-3xl font-black mb-4">Data Management</h2>
            <p className="text-slate-500 mb-8 font-medium">Override the mock dataset with your own CSV for real-time analysis.</p>
            
            <div className="grid grid-cols-1 gap-6">
              <div className="border-2 border-dashed border-slate-200 rounded-2xl p-8 hover:border-blue-400 transition-colors group">
                <input 
                  type="file" 
                  accept=".csv" 
                  onChange={handleFileUpload}
                  className="hidden" 
                  id="csv-upload" 
                />
                <label htmlFor="csv-upload" className="cursor-pointer">
                  <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <svg className="w-8 h-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                    </svg>
                  </div>
                  <p className="font-bold text-slate-800">Upload CSV Dataset</p>
                  <p className="text-xs text-slate-400 mt-1">Required cols: InvoiceDate, Quantity, Price, CustomerID</p>
                </label>
              </div>

              <div className="flex items-center gap-4">
                <div className="h-px bg-slate-100 flex-1"></div>
                <span className="text-xs font-black text-slate-400 uppercase tracking-widest">OR</span>
                <div className="h-px bg-slate-100 flex-1"></div>
              </div>

              <button 
                onClick={resetToMock}
                disabled={dataState.isMock}
                className="w-full py-4 bg-slate-50 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed border border-slate-200 rounded-xl font-bold text-slate-600 transition-all flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Restore Synthetic Mock Data
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Footer omitted for brevity, keeping same as before */}
    </div>
  );
};

export default App;
