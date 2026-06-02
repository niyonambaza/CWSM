import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function ServicePackage() {
  const [records, setRecords] = useState([]);
  const [cars, setCars] = useState([]);
  const [packages, setPackages] = useState([]);
  const [form, setForm] = useState({ ServiceDate: '', PlateNumber: '', PackageNumber: '' });
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchAll = async () => {
    try {
      const [r, c, p] = await Promise.all([
        api.get('/service-package'),
        api.get('/cars'),
        api.get('/packages')
      ]);
      setRecords(r.data);
      setCars(c.data);
      setPackages(p.data);
    } catch { toast.error('Failed to load data'); }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editId) {
        await api.put(`/service-package/${editId}`, form);
        toast.success('Record updated!');
        setEditId(null);
      } else {
        await api.post('/service-package', form);
        toast.success('Service record created!');
      }
      setForm({ ServiceDate: '', PlateNumber: '', PackageNumber: '' });
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally { setLoading(false); }
  };

  const handleEdit = (rec) => {
    setEditId(rec.RecordNumber);
    setForm({
      ServiceDate: rec.ServiceDate?.split('T')[0] || rec.ServiceDate,
      PlateNumber: rec.PlateNumber,
      PackageNumber: rec.PackageNumber
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this service record?')) return;
    try {
      await api.delete(`/service-package/${id}`);
      toast.success('Record deleted');
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const cancelEdit = () => {
    setEditId(null);
    setForm({ ServiceDate: '', PlateNumber: '', PackageNumber: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="text-3xl">🔧</span>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Service Package</h1>
          <p className="text-gray-500 text-sm">Record and manage car service entries</p>
        </div>
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">
          {editId ? `Editing Record #${editId}` : 'New Service Record'}
        </h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Service Date *</label>
            <input type="date" className="input-field" value={form.ServiceDate}
              onChange={e => setForm({ ...form, ServiceDate: e.target.value })} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Car Plate *</label>
            <select className="input-field" value={form.PlateNumber}
              onChange={e => setForm({ ...form, PlateNumber: e.target.value })} required>
              <option value="">Select car...</option>
              {cars.map(c => <option key={c.PlateNumber} value={c.PlateNumber}>{c.PlateNumber} - {c.DriverName}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Package *</label>
            <select className="input-field" value={form.PackageNumber}
              onChange={e => setForm({ ...form, PackageNumber: e.target.value })} required>
              <option value="">Select package...</option>
              {packages.map(p => <option key={p.PackageNumber} value={p.PackageNumber}>{p.PackageName} - {Number(p.PackagePrice).toLocaleString()} RWF</option>)}
            </select>
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={loading} className={`flex-1 ${editId ? 'btn-success' : 'btn-primary'}`}>
              {loading ? '...' : editId ? 'Update' : 'Add'}
            </button>
            {editId && <button type="button" onClick={cancelEdit} className="btn-secondary">Cancel</button>}
          </div>
        </form>
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">Service Records ({records.length})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-gray-500 text-left bg-gray-50">
                <th className="px-3 py-2 font-medium">#</th>
                <th className="px-3 py-2 font-medium">Date</th>
                <th className="px-3 py-2 font-medium">Plate</th>
                <th className="px-3 py-2 font-medium">Driver</th>
                <th className="px-3 py-2 font-medium">Package</th>
                <th className="px-3 py-2 font-medium">Price</th>
                <th className="px-3 py-2 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-8 text-gray-400">No service records</td></tr>
              ) : records.map(rec => (
                <tr key={rec.RecordNumber} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-3 py-2 font-semibold text-blue-700">#{rec.RecordNumber}</td>
                  <td className="px-3 py-2">{rec.ServiceDate?.split('T')[0] || rec.ServiceDate}</td>
                  <td className="px-3 py-2 font-mono text-blue-600">{rec.PlateNumber}</td>
                  <td className="px-3 py-2">{rec.DriverName}</td>
                  <td className="px-3 py-2">{rec.PackageName}</td>
                  <td className="px-3 py-2 font-semibold text-green-600">{Number(rec.PackagePrice).toLocaleString()} RWF</td>
                  <td className="px-3 py-2 flex gap-2">
                    <button onClick={() => handleEdit(rec)} className="text-xs bg-yellow-100 text-yellow-700 hover:bg-yellow-200 px-2 py-1 rounded font-medium">Edit</button>
                    <button onClick={() => handleDelete(rec.RecordNumber)} className="text-xs bg-red-100 text-red-700 hover:bg-red-200 px-2 py-1 rounded font-medium">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
