import { TrendingUp, Award, DollarSign, ShoppingCart, Lightbulb, FileText, ChevronRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from 'recharts';

const METRICS = [
  { label: "Total Revenue", value: "$4.1M", icon: DollarSign, trend: "+12.5%", color: "text-emerald-500", bg: "bg-emerald-50" },
  { label: "Total Orders", value: "12,450", icon: ShoppingCart, trend: "+8.2%", color: "text-blue-500", bg: "bg-blue-50" },
  { label: "Avg Order Value", value: "$329.50", icon: TrendingUp, trend: "+2.1%", color: "text-indigo-500", bg: "bg-indigo-50" },
  { label: "Top Product", value: "Cloud DB", icon: Award, trend: "Stable", color: "text-purple-500", bg: "bg-purple-50" },
];

const MONTHLY_DATA = [
  { name: 'Jan', revenue: 240000 },
  { name: 'Feb', revenue: 210000 },
  { name: 'Mar', revenue: 320000 },
  { name: 'Apr', revenue: 380000 },
  { name: 'May', revenue: 410000 },
  { name: 'Jun', revenue: 450000 },
  { name: 'Jul', revenue: 420000 },
  { name: 'Aug', revenue: 480000 },
  { name: 'Sep', revenue: 520000 },
  { name: 'Oct', revenue: 600000 },
  { name: 'Nov', revenue: 680000 },
  { name: 'Dec', revenue: 750000 },
];

const REGION_DATA = [
  { region: 'North America', sales: 1250000 },
  { region: 'Europe', sales: 980000 },
  { region: 'Asia Pacific', sales: 1450000 },
  { region: 'Latin America', sales: 420000 },
];

export default function AnalyticsTab() {
  return (
    <div className="flex-1 overflow-y-auto bg-slate-50/50 p-8 flex flex-col gap-8 w-full max-w-7xl mx-auto">
      
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Analytics Dashboard</h1>
          <p className="text-slate-500 text-lg mt-1">Key metrics and automated insights from your data.</p>
        </div>
        <button className="bg-slate-800 text-white px-5 py-2.5 rounded-xl font-semibold shadow-md hover:bg-slate-900 transition-colors flex items-center gap-2 text-sm">
          <FileText size={16} /> Export Report
        </button>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {METRICS.map((m, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl shadow-xl shadow-slate-200/40 border border-slate-100 flex items-start justify-between group hover:-translate-y-1 transition-transform">
            <div>
              <p className="text-slate-500 text-sm font-semibold mb-1 uppercase tracking-wider">{m.label}</p>
              <h3 className="text-3xl font-extrabold text-slate-800">{m.value}</h3>
              <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-100">
                <TrendingUp size={12} /> {m.trend} from last month
              </div>
            </div>
            <div className={`p-4 flex items-center justify-center rounded-xl ${m.bg} ${m.color}`}>
              <m.icon size={28} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         {/* Charts */}
         <div className="lg:col-span-2 space-y-6">
            
            <div className="bg-white p-6 rounded-2xl shadow-xl shadow-slate-200/40 border border-slate-100 h-[400px] flex flex-col">
               <h3 className="font-bold text-slate-800 mb-6 text-xl">Revenue Trends (YTD)</h3>
               <div className="flex-1 w-full">
                 <ResponsiveContainer width="100%" height="100%">
                   <LineChart data={MONTHLY_DATA}>
                     <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                     <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                     <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dx={-10} tickFormatter={(val: any) => `$${val/1000}k`} />
                     <Tooltip 
                       contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} 
                       formatter={(val: any) => [`$${val.toLocaleString()}`, 'Revenue']}
                     />
                     <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={4} dot={{r: 4, strokeWidth: 2}} activeDot={{r: 8, fill: '#3b82f6', stroke: '#fff', strokeWidth: 3}} />
                   </LineChart>
                 </ResponsiveContainer>
               </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-xl shadow-slate-200/40 border border-slate-100 h-[380px] flex flex-col">
               <h3 className="font-bold text-slate-800 mb-6 text-xl">Revenue by Region</h3>
               <div className="flex-1 w-full">
                 <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={REGION_DATA} layout="vertical" margin={{ left: 40 }}>
                     <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                     <XAxis type="number" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} tickFormatter={(val: any) => `$${val/1000}k`} />
                     <YAxis type="category" dataKey="region" axisLine={false} tickLine={false} tick={{fill: '#475569', fontSize: 13, fontWeight: 600}} />
                     <Tooltip 
                       cursor={{fill: '#f1f5f9'}}
                       contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} 
                       formatter={(val: any) => [`$${val.toLocaleString()}`, 'Sales']}
                     />
                     <Bar dataKey="sales" fill="#8b5cf6" radius={[0, 8, 8, 0]} barSize={32} />
                   </BarChart>
                 </ResponsiveContainer>
               </div>
            </div>

         </div>

         {/* Sidebar: Insights & Reports */}
         <div className="space-y-6">
            
            {/* Auto-generated Insights */}
            <div className="bg-gradient-to-br from-indigo-600 to-blue-700 p-6 rounded-2xl shadow-xl text-white relative overflow-hidden">
               <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-white opacity-10 blur-2xl"></div>
               <h3 className="font-bold text-xl mb-6 flex items-center gap-2 relative z-10"><Lightbulb size={24} className="text-yellow-300" fill="currentColor" /> AI Data Insights</h3>
               
               <div className="space-y-4 relative z-10">
                 <div className="bg-white/10 border border-white/20 p-4 rounded-xl backdrop-blur-sm">
                   <p className="font-semibold text-sm">Strong Q4 Performance</p>
                   <p className="text-sm mt-1 opacity-90 leading-relaxed text-indigo-100">Revenue increased by <span className="text-yellow-300 font-bold">20%</span> in Q4 compared to Q3, driven by a surge in North American sales.</p>
                 </div>
                 <div className="bg-white/10 border border-white/20 p-4 rounded-xl backdrop-blur-sm">
                   <p className="font-semibold text-sm">Top Product Emergence</p>
                   <p className="text-sm mt-1 opacity-90 leading-relaxed text-indigo-100"><span className="text-yellow-300 font-bold">Cloud DB</span> is the top-selling product this year accounting for 35% of total revenue.</p>
                 </div>
                 <div className="bg-white/10 border border-white/20 p-4 rounded-xl backdrop-blur-sm">
                   <p className="font-semibold text-sm">Regional Drop</p>
                   <p className="text-sm mt-1 opacity-90 leading-relaxed text-indigo-100">Latin America sales fell by 4% in November.</p>
                 </div>
               </div>
            </div>

            {/* Saved Reports */}
            <div className="bg-white p-6 rounded-2xl shadow-xl shadow-slate-200/40 border border-slate-100">
               <h3 className="font-bold text-slate-800 text-xl mb-4">Saved Reports</h3>
               <div className="space-y-3">
                 {['Weekly Executive Summary', 'Q3 Sales by Product', 'Customer Churn Analysis', 'Monthly Region Drilldown'].map((report, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-100 cursor-pointer group">
                       <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-500 flex items-center justify-center shrink-0">
                            <FileText size={18} />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-700 group-hover:text-blue-600 transition-colors">{report}</p>
                            <p className="text-xs text-slate-400 mt-0.5">Updated 2 days ago</p>
                          </div>
                       </div>
                       <ChevronRight size={16} className="text-slate-300 group-hover:text-blue-500" />
                    </div>
                 ))}
               </div>
            </div>

         </div>
      </div>
    </div>
  );
}
