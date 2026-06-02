import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function Reports() {
  const [reports, setReports] = useState([]);
  const [summary, setSummary] = useState(null);
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchSummary = async () => {
    try {
      const res = await api.get('/reports/summary');
      setSummary(res.data);
    } catch {}
  };

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await api.get('/reports/daily', { params: date ? { date } : {} });
      setReports(res.data);
    } catch { toast.error('Failed to load reports'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchSummary(); fetchReports(); }, []);

  const totalPaid = reports.reduce((s, r) => s + Number(r.AmountPaid), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="text-3xl">📊</span>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Reports</h1>
          <p className="text-gray-500 text-sm">Daily service and payment reports</p>
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { label: 'Total Cars', value: summary.totalCars, icon: '🚗', color: 'blue' },
            { label: 'Packages', value: summary.totalPackages, icon: '📦', color: 'purple' },
            { label: 'Services', value: summary.totalRecords, icon: '🔧', color: 'yellow' },
            { label: "Today's Revenue", value: `${Number(summary.todayRevenue).toLocaleString()} RWF`, icon: '📅', color: 'green' },
            { label: 'Total Revenue', value: `${Number(summary.totalRevenue).toLocaleString()} RWF`, icon: '💰', color: 'emerald' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
              <div className="text-2xl mb-1">{s.icon}</div>
              <div className="text-xl font-bold text-gray-800">{s.value}</div>
              <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Filter */}
      <div className="card">
        <div className="flex flex-wrap gap-3 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Filter by Date</label>
            <input type="date" className="input-field w-auto" value={date}
              onChange={e => setDate(e.target.value)} />
          </div>
          <button onClick={fetchReports} className="btn-primary">Filter</button>
          <button onClick={() => { setDate(''); setTimeout(fetchReports, 0); }} className="btn-secondary">Clear</button>
        </div>
      </div>

      {/* Report Table */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-700">
            Daily Report {date ? `— ${date}` : '(All Time)'}
          </h2>
          <div className="text-right">
            <span className="text-sm text-gray-500">{reports.length} records</span>
            <div className="text-lg font-bold text-green-600">{totalPaid.toLocaleString()} RWF total</div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 text-left">
                <th className="px-3 py-2 font-medium">Plate Number</th>
                <th className="px-3 py-2 font-medium">Driver</th>
                <th className="px-3 py-2 font-medium">Package Name</th>
                <th className="px-3 py-2 font-medium">Description</th>
                <th className="px-3 py-2 font-medium">Amount Paid</th>
                <th className="px-3 py-2 font-medium">Payment Date</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-8 text-gray-400">Loading...</td></tr>
              ) : reports.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-8 text-gray-400">No records found</td></tr>
              ) : reports.map((r, i) => (
                <tr key={i} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-3 py-2 font-mono font-semibold text-blue-700">{r.PlateNumber}</td>
                  <td className="px-3 py-2">{r.DriverName}</td>
                  <td className="px-3 py-2 font-medium">{r.PackageName}</td>
                  <td className="px-3 py-2 text-gray-500">{r.PackageDescription}</td>
                  <td className="px-3 py-2 font-bold text-green-600">{Number(r.AmountPaid).toLocaleString()} RWF</td>
                  <td className="px-3 py-2">{r.PaymentDate?.split('T')[0] || r.PaymentDate}</td>
                </tr>
              ))}
            </tbody>
            {reports.length > 0 && (
              <tfoot>
                <tr className="bg-green-50 font-bold text-green-800">
                  <td colSpan={4} className="px-3 py-2">TOTAL</td>
                  <td className="px-3 py-2">{totalPaid.toLocaleString()} RWF</td>
                  <td></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
}
