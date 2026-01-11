
import React from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { ForecastPoint } from '../types';

interface ForecasterProps {
  forecastData: ForecastPoint[];
}

const Forecaster: React.FC<ForecasterProps> = ({ forecastData }) => {
  return (
    <div className="space-y-6">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h3 className="text-2xl font-black text-slate-900">Demand Forecasting</h3>
            <p className="text-sm text-slate-500 font-medium">Predictive analysis based on current transaction history</p>
          </div>
          <div className="flex gap-2">
            <span className="px-3 py-1 bg-slate-100 rounded-full text-[10px] font-bold text-slate-600 border border-slate-200 uppercase tracking-tighter">Prophet Model</span>
          </div>
        </div>

        <div className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={forecastData}>
              <defs>
                <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="date" 
                stroke="#94a3b8" 
                fontSize={11} 
                fontWeight="bold"
                tickFormatter={(val) => new Date(val).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              />
              <YAxis stroke="#94a3b8" fontSize={11} fontWeight="bold" />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontSize: '12px' }}
              />
              <Area 
                type="monotone" 
                dataKey="sales" 
                stroke="#2563eb" 
                fillOpacity={1} 
                fill="url(#colorSales)" 
                strokeWidth={3}
                dot={false}
                name="Revenue"
              />
              {forecastData.length > 30 && (
                <ReferenceLine 
                  x={forecastData[Math.floor(forecastData.length / 2)].date} 
                  stroke="#ef4444" 
                  strokeDasharray="5 5" 
                  label={{ position: 'top', value: 'Forecast Point', fill: '#ef4444', fontSize: 10, fontWeight: 'bold' }} 
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Forecaster;
