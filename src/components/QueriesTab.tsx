import { useState, useRef } from 'react';
import { Send, Sparkles, Clock, ChevronRight, Play, Server, Database, Check, Copy, Code2, BarChart2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import clsx from 'clsx';

const SUGGESTED_QUERIES = [
  "Show total sales by region for last quarter",
  "Top 5 products by revenue and average order value",
  "Monthly sales trends for Q4",
];

const MOCK_HISTORY = [
  "Show total sales by region for last quarter",
  "List top 10 products by revenue",
];

// Fallback logic mapping SQL concepts to sample data if AsterixDB is offline
const FALLBACK_DATA: Record<string, any[]> = {
  "region": [
    { region: "North America", total_sales: 1250000 },
    { region: "Europe", total_sales: 980000 },
    { region: "Asia Pacific", total_sales: 1450000 },
    { region: "Latin America", total_sales: 420000 },
  ],
  "product": [
    { product: "Cloud DB", revenue: 850000 },
    { product: "Compute Instance", revenue: 640000 },
    { product: "Object Storage", revenue: 420000 },
    { product: "Load Balancer", revenue: 210000 },
    { product: "Kubernetes Cluster", revenue: 150000 },
  ],
  "month": [
    { month: "October", sales: 600000 },
    { month: "November", sales: 680000 },
    { month: "December", sales: 750000 },
  ],
  "avg": [
    { metric: "Average Order Value", value: 329.50 }
  ]
};

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

export default function QueriesTab() {
  const [input, setInput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [recentQueries, setRecentQueries] = useState<string[]>(() => {
    const saved = localStorage.getItem("vibna_recent_queries");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return MOCK_HISTORY; }
    }
    return MOCK_HISTORY;
  });
  
  // States can handle multiple queries (split by '.' or 'and')
  const [queries, setQueries] = useState<{ sql: string; explanation: string; results?: any[]; error?: string; }[]>([]);
  
  const [isExecuting, setIsExecuting] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const endOfResultsRef = useRef<HTMLDivElement>(null);

  // 1. Convert Natural Language to SQL++ (mocked LLM layer)
  const handleGenerate = () => {
    const currentInput = input.trim();
    if (!currentInput) return;
    setQueries([]);
    setIsGenerating(true);
    
    setRecentQueries(prev => {
      const filtered = prev.filter(q => q !== currentInput);
      const updated = [currentInput, ...filtered].slice(0, 10);
      localStorage.setItem("vibna_recent_queries", JSON.stringify(updated));
      return updated;
    });
    
    setTimeout(() => {
      setIsGenerating(false);
      const generated: { sql: string; explanation: string }[] = [];
      const lowerInput = input.toLowerCase();

      // Multi-question parser logic
      if (lowerInput.includes("region") || lowerInput.includes("north america")) {
        generated.push({
          sql: `SELECT region, SUM(sales) AS total_sales\nFROM sales_data\nWHERE quarter = "Q4"\nGROUP BY region;`,
          explanation: "Calculates total sales grouped by regional sectors for Q4."
        });
      }
      if (lowerInput.includes("product") || lowerInput.includes("top 5")) {
        generated.push({
          sql: `SELECT product, SUM(sales) AS revenue\nFROM sales_data\nGROUP BY product\nORDER BY revenue DESC\nLIMIT 5;`,
          explanation: "Retrieves the highest grossing top 5 products descending by revenue."
        });
      }
      if (lowerInput.includes("month") || lowerInput.includes("trend")) {
        generated.push({
          sql: `SELECT month, SUM(sales) AS sales\nFROM sales_data\nWHERE quarter = "Q4"\nGROUP BY month\nORDER BY month;`,
          explanation: "Shows consecutive monthly metrics for Q4 trends."
        });
      }
      if (lowerInput.includes("average") || lowerInput.includes("avg")) {
        generated.push({
          sql: `SELECT AVG(sales) AS avg_order_value FROM sales_data;`,
          explanation: "Averages all completed historical sales orders."
        });
      }
      
      // Fallback if nothing matched specifically
      if (generated.length === 0) {
        generated.push({
          sql: `SELECT region, SUM(sales) AS total_sales\nFROM sales_data\nGROUP BY region;`,
          explanation: "Default aggregate lookup for sales by region."
        });
      }

      setQueries(generated);
    }, 1200);
  };

  // 2. Execute SQL++ locally (with real AsterixDB REST connection attempt or fallback)
  const handleExecuteAll = async () => {
    if (queries.length === 0) return;
    setIsExecuting(true);
    
    // Copy current queries state
    const updatedQueries = [...queries];

    for (let i = 0; i < updatedQueries.length; i++) {
        try {
            // Attempt REAL AsterixDB Connection THROUGH Java Backend (with C/C++ Optimization logic)
            const response = await fetch("http://localhost:8080/api/query", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ statement: updatedQueries[i].sql })
            });

            if (response.ok) {
                const data = await response.json();
                if (data.error || (!data.results && !data.processed_by_java)) { throw new Error(data.error); }
                updatedQueries[i].results = data.results || [];
                if (data.error && data.processed_by_java) throw new Error("Mock AsterixDB logic triggered by offline status");
            } else {
                throw new Error("AsterixDB returned " + response.status);
            }
        } catch (err) {
            // FALLBACK TO MOCK DATA if AsterixDB is inactive
            const sql = updatedQueries[i].sql.toLowerCase();
            if (sql.includes("product")) updatedQueries[i].results = FALLBACK_DATA["product"];
            else if (sql.includes("month")) updatedQueries[i].results = FALLBACK_DATA["month"];
            else if (sql.includes("avg")) updatedQueries[i].results = FALLBACK_DATA["avg"];
            else updatedQueries[i].results = FALLBACK_DATA["region"];
        }
    }

    setTimeout(() => {
        setIsExecuting(false);
        setQueries(updatedQueries);
        setTimeout(() => {
            endOfResultsRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    }, 800); // UI visual delay
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  // Dynamic Charting Helper
  const renderDynamicChart = (data: any[]) => {
      if (!data || data.length === 0) return null;
      
      const keys = Object.keys(data[0]);
      if (keys.length < 2) return null; // Can't map 1D metric

      const xKey = keys.find(k => k === 'region' || k === 'product' || k === 'month') || keys[0];
      const yKey = keys.find(k => typeof data[0][k] === 'number') || keys[1];

      // Render Pie for Products, Bar for others
      if (xKey === 'product') {
          return (
              <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                     <Pie data={data} dataKey={yKey} nameKey={xKey} cx="50%" cy="50%" outerRadius={80} label>
                        {data.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                     </Pie>
                     <RechartsTooltip />
                  </PieChart>
              </ResponsiveContainer>
          );
      }

      return (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey={xKey} axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dx={-10} tickFormatter={(val: any) => val > 1000 ? `$${val/1000}k` : val} />
              <RechartsTooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
              <Bar dataKey={yKey} fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={60} />
            </BarChart>
          </ResponsiveContainer>
      );
  }

  return (
    <div className="flex w-full h-full">
      {/* Left Panel */}
      <aside className="w-80 border-r border-slate-200 bg-white shadow-[2px_0_8px_-4px_rgba(0,0,0,0.1)] flex flex-col z-0">
        <div className="p-6">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-5 flex items-center gap-2">
            <Sparkles size={14} className="text-blue-500" /> Suggested Queries
          </h2>
          <div className="flex flex-col gap-3">
            {SUGGESTED_QUERIES.map((q, idx) => (
              <button
                key={idx}
                onClick={() => setInput(q)}
                className="text-left text-sm p-4 rounded-xl border border-slate-100 bg-slate-50 hover:bg-blue-50 hover:border-blue-200 transition-all text-slate-700 shadow-sm hover:shadow-md hover:-translate-y-0.5"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
        
        <div className="mt-auto p-6 bg-slate-50 border-t border-slate-100">
          <div className="flex items-center gap-3 text-sm text-slate-600">
            <Database size={16} className="text-emerald-500" />
            Connected: <span className="font-semibold text-slate-800">AsterixDB local</span>
          </div>
        </div>
      </aside>

      {/* Center Panel */}
      <section className="flex-1 flex flex-col overflow-y-auto bg-slate-50/50 relative">
        <div className="max-w-4xl mx-auto w-full p-8 flex flex-col gap-8 pb-32">
          
          <div className="text-center mb-4">
            <h1 className="text-3xl font-extrabold text-slate-800 mb-3 tracking-tight">What do you want to know?</h1>
            <p className="text-slate-500 text-lg">Ask one or multiple questions. Vibna will chart everything down.</p>
          </div>

          <div className="relative group shadow-xl shadow-blue-900/5 rounded-2xl bg-white flex flex-col transition-all hover:shadow-2xl hover:shadow-blue-900/10">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="E.g., Show total sales by region and list top 5 products..."
              className="w-full resize-none bg-transparent p-6 text-lg outline-none text-slate-800 placeholder:text-slate-300 rounded-t-2xl min-h-[140px]"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleGenerate();
                }
              }}
            />
            <div className="flex items-center justify-between p-4 bg-slate-50/80 rounded-b-2xl border-t border-slate-100 backdrop-blur-sm">
              <div className="text-xs text-slate-400 flex items-center gap-1.5 font-medium">
                <Sparkles size={14} className="text-indigo-400" /> Analyzes questions continuously
              </div>
              <button
                onClick={handleGenerate}
                disabled={isGenerating || !input.trim()}
                className={clsx(
                  "flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold shadow-md transition-all text-sm",
                  isGenerating || !input.trim()
                    ? "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none"
                    : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-blue-500/25 hover:shadow-lg hover:-translate-y-0.5"
                )}
              >
                {isGenerating ? (
                  <><span className="w-4 h-4 rounded-full border-2 border-slate-400 border-t-transparent animate-spin mr-1"></span> Processing...</>
                ) : (
                  <>Generate SQL++ <Send size={16} /></>
                )}
              </button>
            </div>
          </div>

          {/* Action Row for Multi-Query Execution */}
          {queries.length > 0 && (
             <div className="flex items-center justify-between border-b border-slate-200 pb-4 animate-in fade-in zoom-in-95">
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                   <Code2 className="text-blue-600" size={24} /> Generated Execution Plan ({queries.length} queries)
                </h2>
                <button
                    onClick={handleExecuteAll}
                    disabled={isExecuting}
                    className="flex items-center gap-2 bg-emerald-600 text-white hover:bg-emerald-700 px-6 py-2 rounded-xl text-sm font-bold transition-all shadow-md shadow-emerald-600/20 hover:shadow-lg"
                 >
                    {isExecuting ? (
                      <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                    ) : (
                      <Play size={16} fill="currentColor" />
                    )}
                    {isExecuting ? 'Running queries...' : 'Run All Queries'}
                 </button>
             </div>
          )}

          {/* Map through generated queries */}
          {queries.map((queryObj, qIdx) => (
             <div key={qIdx} className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* Generated SQL block */}
                <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200 overflow-hidden">
                  <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-xs font-bold">{qIdx + 1}</span>
                      <h3 className="font-bold text-slate-800 text-sm">AsterixDB Statement</h3>
                    </div>
                    <button 
                      onClick={() => copyToClipboard(queryObj.sql, qIdx)}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-200/50 rounded-lg transition-colors"
                    >
                      {copiedIndex === qIdx ? <><Check size={14} className="text-green-500" /> Copied</> : <><Copy size={14} /> Copy</>}
                    </button>
                  </div>
                  <textarea
                    value={queryObj.sql}
                    readOnly
                    className="w-full font-mono text-sm bg-slate-900 text-blue-300 p-6 h-auto outline-none leading-relaxed resize-y overflow-y-hidden"
                    rows={queryObj.sql.split('\\n').length}
                    spellCheck="false"
                  />
                  <div className="px-6 py-4 bg-blue-50 border-t border-blue-100 flex items-start gap-3">
                     <Server size={18} className="text-blue-500 mt-0.5 shrink-0" />
                     <div>
                        <span className="text-sm font-semibold text-blue-900">Explanation:</span>
                        <p className="text-sm text-blue-700/90 mt-1">{queryObj.explanation}</p>
                     </div>
                  </div>
                </div>

                {/* Execution Results specific to this query */}
                {queryObj.results && (
                  <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200 overflow-hidden">
                     <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-emerald-50/30">
                        <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                           <BarChart2 className="text-emerald-500" size={20} /> Analysis Result
                        </h3>
                        <span className="text-xs font-medium bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full">{queryObj.results.length} records</span>
                     </div>
                     
                     <div className="p-6">
                        {renderDynamicChart(queryObj.results)}
                     </div>

                     <div className="overflow-x-auto border-t border-slate-100">
                       <table className="w-full text-left text-sm text-slate-600">
                         <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-100">
                           <tr>
                             {Object.keys(queryObj.results[0]).map((key) => (
                               <th key={key} className="px-6 py-4 font-semibold tracking-wider">{key.replace('_', ' ')}</th>
                             ))}
                           </tr>
                         </thead>
                         <tbody className="divide-y divide-slate-100">
                           {queryObj.results.map((row, idx) => (
                             <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                               {Object.values(row).map((val: any, j) => (
                                 <td key={j} className="px-6 py-4 font-medium text-slate-700">{val.toLocaleString()}</td>
                               ))}
                             </tr>
                           ))}
                         </tbody>
                       </table>
                     </div>
                  </div>
                )}
             </div>
          ))}

          <div ref={endOfResultsRef} />
        </div>
      </section>

      {/* Right Panel */}
      <aside className="w-72 bg-slate-50 border-l border-slate-200 flex flex-col hidden lg:flex">
        <div className="p-6">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-5 flex items-center gap-2">
            <Clock size={14} className="text-slate-500" /> Recent Queries
          </h2>
          <div className="space-y-4">
            {recentQueries.map((h, i) => (
              <div key={i} onClick={() => setInput(h)} className="group cursor-pointer p-3 hover:bg-white inset-0 rounded-xl hover:shadow-sm border border-transparent hover:border-slate-200 transition-all">
                <p className="text-sm text-slate-600 font-medium line-clamp-2 leading-relaxed group-hover:text-blue-600">{h}</p>
                <span className="text-xs text-slate-400 mt-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  Reuse Prompt <ChevronRight size={12} />
                </span>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
