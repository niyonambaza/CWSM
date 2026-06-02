import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function Packages() {
  const [packages, setPackages] = useState([]);
  const [form, setForm] = useState({ PackageName: '', PackageDescription: '', PackagePrice: '' });
  const [loading, setLoading] = useState(false);

  const fetchPackages = async () => {
    try {
      const res = await api.get('/packages');
      setPackages(res.data);
    } catch { toast.error('Failed to load packages'); }
  };

  useEffect(() => { fetchPackages(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/packages', form);
      toast.success('Package created successfully!');
      setForm({ PackageName: '', PackageDescription: '', PackagePrice: '' });
      fetchPackages();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create package');
    } finally { setLoading(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="text-3xl">📦</span>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Packages</h1>
          <p className="text-gray-500 text-sm">Manage service packages and pricing</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Add New Package</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Package Name *</label>
              <input className="input-field" placeholder="e.g. Basic wash" value={form.PackageName}
                onChange={e => setForm({ ...form, PackageName: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Description</label>
              <textarea className="input-field" rows={3} placeholder="Describe what's included..."
                value={form.PackageDescription}
                onChange={e => setForm({ ...form, PackageDescription: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Price (RWF) *</label>
              <input type="number" className="input-field" placeholder="e.g. 5000" value={form.PackagePrice}
                onChange={e => setForm({ ...form, PackagePrice: e.target.value })} required min="0" />
            </div>
            <button type="submit" disabled={loading} className="w-full btn-primary">
              {loading ? 'Creating...' : 'Create Package'}
            </button>
          </form>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Available Packages ({packages.length})</h2>
          <div className="space-y-3">
            {packages.length === 0 ? (
              <p className="text-center text-gray-400 py-8">No packages yet</p>
            ) : packages.map(pkg => (
              <div key={pkg.PackageNumber} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-800">{pkg.PackageName}</h3>
                    <p className="text-gray-500 text-sm mt-1">{pkg.PackageDescription}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-green-600">{Number(pkg.PackagePrice).toLocaleString()}</span>
                    <p className="text-xs text-gray-400">RWF</p>
                  </div>
                </div>
                <div className="mt-2">
                  <span className="text-xs text-gray-400">#{pkg.PackageNumber}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
