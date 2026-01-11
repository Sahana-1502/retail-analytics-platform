
import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, ZAxis, Cell
} from 'recharts';
import { ClusterData, RetailTransaction } from '../types';

interface DashboardProps {
  transactions: RetailTransaction[];
  clusters: ClusterData[];
}

const Dashboard: React.FC<DashboardProps> = ({ transactions, clusters }) => {
  const kpis = useMemo(() => {
    const revenue = transactions.reduce((acc, curr) => acc + (curr.TotalSales || 0), 0);
    const customers = new Set(transactions.map(t => t.CustomerID)).size;
    const avgBasket = transactions.length > 0 ? revenue / transactions.length : 0;
    
    return {
      revenue: revenue.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }),
      customers: customers.toLocaleString(),
      avgBasket: avgBasket.toLocaleString('en-US', { style: 'currency', currency: 'USD' }),
      records: transactions.length.toLocaleString()
    };
  }, [transactions]);

  const categoryPerformance = useMemo(() => {
    const map = new Map<string, number>();
    transactions.forEach(t => {
      const cat = t.Category || 'Other';
      map.set(cat, (map.get(cat) || 0) + (t.TotalSales || 0));
    });
    return Array.from(map.entries())
      .map(([name, sales]) => ({ name, sales }))
      .sort((a, b) => b.sales - a.sales);
  }, [transactions]);

  const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#6366f1'];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Total Revenue', value: kpis.revenue, sub: 'Live Calculation', color: 'text-blue-600' },
          { label: 'Unique Customers', value: kpis.customers, sub: 'Active Segment', color: 'text-green-600' },
          { label: 'Avg Transaction', value: kpis.avgBasket, sub: 'Basket Value', color: 'text-orange-600' },
          { label: 'Data Points', value: kpis.records, sub: 'Parsed Records', color: 'text-indigo-600' }
        ].map((kpi, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">{kpi.label}</p>
            <h3 className="text-3xl font-black mt-2 text-slate-900">{kpi.value}</h3>
            <span className={`text-[11px] font-bold mt-2 inline-block ${kpi.color}`}>{kpi.sub}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
          <div className="mb-6">
            <h3 className="text-xl font-black text-slate-900">Segment Distribution</h3>
            <p className="text-sm text-slate-500 font-medium mt-1">Clustered View of Customer Loyalty & Value</p>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis type="number" dataKey="recency" name="Recency" unit=" d" stroke="#94a3b8" fontSize={11} fontWeight="bold" />
                <YAxis type="number" dataKey="monetary" name="Monetary" unit="$" stroke="#94a3b8" fontSize={11} fontWeight="bold" />
                <ZAxis type="number" range={[60, 60]} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                <Scatter name="Customers" data={clusters}>
                  {clusters.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[entry.cluster % COLORS.length]} fillOpacity={0.6} stroke={COLORS[entry.cluster % COLORS.length]} strokeWidth={2} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
          <div className="mb-6">
            <h3 className="text-xl font-black text-slate-900">Category Revenue</h3>
            <p className="text-sm text-slate-500 font-medium mt-1">Drill-down of sales by product vertical</p>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryPerformance} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" stroke="#94a3b8" fontSize={11} fontWeight="bold" />
                <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={11} fontWeight="bold" width={80} />
                <Tooltip cursor={{fill: '#f8fafc'}} />
                <Bar dataKey="sales" fill="#2563eb" radius={[0, 4, 4, 0]} barSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
