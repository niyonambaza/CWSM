import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const CAR_TYPES = ['Sedan', 'SUV', 'Hatchback', 'Pickup', 'Minibus', 'Truck', 'Coupe', 'Van'];
const CAR_SIZES = ['Small', 'Medium', 'Large', 'Extra Large'];

export default function Cars() {
  const [cars, setCars] = useState([]);
  const [form, setForm] = useState({ PlateNumber: '', CarType: '', CarSize: '', DriverName: '', PhoneNumber: '' });
  const [loading, setLoading] = useState(false);

  const fetchCars = async () => {
    try {
      const res = await api.get('/cars');
      setCars(res.data);
    } catch { toast.error('Failed to load cars'); }
  };

  useEffect(() => { fetchCars(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/cars', form);
      toast.success('Car registered successfully!');
      setForm({ PlateNumber: '', CarType: '', CarSize: '', DriverName: '', PhoneNumber: '' });
      fetchCars();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to register car');
    } finally { setLoading(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="text-3xl">🚘</span>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Cars</h1>
          <p className="text-gray-500 text-sm">Register and view cars</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Register New Car</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Plate Number *</label>
              <input className="input-field" placeholder="e.g. RAB 123 A" value={form.PlateNumber}
                onChange={e => setForm({ ...form, PlateNumber: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Car Type *</label>
              <select className="input-field" value={form.CarType}
                onChange={e => setForm({ ...form, CarType: e.target.value })} required>
                <option value="">Select type...</option>
                {CAR_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Car Size *</label>
              <select className="input-field" value={form.CarSize}
                onChange={e => setForm({ ...form, CarSize: e.target.value })} required>
                <option value="">Select size...</option>
                {CAR_SIZES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Driver Name *</label>
              <input className="input-field" placeholder="Full name" value={form.DriverName}
                onChange={e => setForm({ ...form, DriverName: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Phone Number *</label>
              <input className="input-field" placeholder="07XXXXXXXX" value={form.PhoneNumber}
                onChange={e => setForm({ ...form, PhoneNumber: e.target.value })} required />
            </div>
            <button type="submit" disabled={loading} className="w-full btn-primary">
              {loading ? 'Registering...' : 'Register Car'}
            </button>
          </form>
        </div>

        {/* Table */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Registered Cars ({cars.length})</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500 text-left">
                  <th className="pb-2 font-medium">Plate</th>
                  <th className="pb-2 font-medium">Type</th>
                  <th className="pb-2 font-medium">Size</th>
                  <th className="pb-2 font-medium">Driver</th>
                  <th className="pb-2 font-medium">Phone</th>
                </tr>
              </thead>
              <tbody>
                {cars.length === 0 ? (
                  <tr><td colSpan={5} className="text-center py-8 text-gray-400">No cars registered yet</td></tr>
                ) : cars.map(car => (
                  <tr key={car.PlateNumber} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-2 font-mono font-semibold text-blue-700">{car.PlateNumber}</td>
                    <td className="py-2">{car.CarType}</td>
                    <td className="py-2"><span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full">{car.CarSize}</span></td>
                    <td className="py-2">{car.DriverName}</td>
                    <td className="py-2">{car.PhoneNumber}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
