import { Database, TableProperties, Box, Link, Activity, Layers, ActivitySquare } from 'lucide-react';

const DATASETS = [
  {
    name: 'sales_data',
    status: 'Connected',
    icon: Database,
    color: 'text-emerald-500',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    records: '1.2M',
    fields: [
      { name: 'region', type: 'string', desc: 'Geographic location (e.g., North America)' },
      { name: 'sales', type: 'number', desc: 'Total transaction amount' },
      { name: 'customer_name', type: 'string', desc: 'Client or buyer identifier' },
      { name: 'product', type: 'string', desc: 'Name of the sold item' },
      { name: 'date', type: 'string', desc: 'Transaction timestamp' },
      { name: 'quarter', type: 'string', desc: 'Financial quarter (e.g., Q4)' }
    ]
  },
  {
    name: 'user_logs',
    status: 'Syncing',
    icon: Box,
    color: 'text-blue-500',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    records: '8.4M',
    fields: [
      { name: 'user_id', type: 'string', desc: 'Unique user identifier' },
      { name: 'event_type', type: 'string', desc: 'Interaction type' },
      { name: 'timestamp', type: 'datetime', desc: 'Time of occurrence' }
    ]
  }
];

export default function DataSourcesTab() {
  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 p-8 flex flex-col gap-6 max-w-6xl mx-auto w-full">
      <div className="flex items-center justify-between bg-white p-6 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 mb-2">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight flex items-center gap-3">
            <Layers className="text-blue-600 shrink-0" size={32} />
            Data Sources
          </h1>
          <p className="text-slate-500 mt-2 text-lg">Manage schemas and connections to your local or cloud AsterixDB clusters.</p>
        </div>
        <button className="flex items-center gap-2 bg-slate-800 text-white px-5 py-2.5 rounded-xl font-semibold shadow-md border hover:bg-slate-900 transition-colors">
          <Link size={16} /> Connect Database
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {DATASETS.map((ds, idx) => (
          <div key={idx} className="bg-white rounded-2xl shadow-lg border border-slate-100 flex flex-col overflow-hidden group hover:shadow-xl transition-shadow">
            
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex items-start justify-between bg-slate-50/50">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-2xl shadow-sm border \${ds.bg} \${ds.color} \${ds.border}`}>
                  <ds.icon size={28} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-800">{ds.name}</h3>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-sm text-slate-500 font-medium bg-white px-2.5 py-1 rounded-md shadow-sm border border-slate-200 flex items-center gap-1.5">
                      <TableProperties size={14} className="text-blue-500" /> {ds.records} rows
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                 <span className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full \${ds.status === 'Connected' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700 flex items-center gap-1'}`}>
                   {ds.status === 'Syncing' && <ActivitySquare className="animate-pulse" size={14} />} {ds.status}
                 </span>
              </div>
            </div>

            {/* Schema Explorer */}
            <div className="p-6 flex-1 flex flex-col">
              <h4 className="text-sm font-semibold text-slate-500 mb-4 uppercase tracking-widest">Schema Definition</h4>
              <div className="overflow-x-auto border border-slate-100 rounded-xl overflow-hidden shadow-sm">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-100">
                    <tr>
                      <th className="px-4 py-3 font-semibold text-slate-600">Field Column</th>
                      <th className="px-4 py-3 font-semibold text-slate-600">Data Type</th>
                      <th className="px-4 py-3 font-semibold text-slate-600">Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {ds.fields.map((field, fIdx) => (
                      <tr key={fIdx} className="hover:bg-slate-50/50 transition-colors group/row">
                        <td className="px-4 py-3 font-medium text-slate-800">{field.name}</td>
                        <td className="px-4 py-3">
                          <span className="font-mono text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded flex w-fit">{field.type}</span>
                        </td>
                        <td className="px-4 py-3 text-slate-500 truncate max-w-[200px]">{field.desc}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-6 text-sm text-slate-400 flex items-center gap-2 border-t border-slate-100 pt-5">
                <Activity size={14} /> Last synchronized today at 09:42 AM
              </div>
            </div>

          </div>
        ))}
      </div>
    </div>
  );
}
