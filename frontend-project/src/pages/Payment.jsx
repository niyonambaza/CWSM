import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function Payment() {
  const [payments, setPayments] = useState([]);
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState({ AmountPaid: '', PaymentDate: '', RecordNumber: '' });
  const [loading, setLoading] = useState(false);
  const [bill, setBill] = useState(null);

  const fetchAll = async () => {
    try {
      const [pay, srv] = await Promise.all([
        api.get('/payment'),
        api.get('/service-package')
      ]);
      setPayments(pay.data);
      setRecords(srv.data);
    } catch { toast.error('Failed to load data'); }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleRecordSelect = (e) => {
    const recNum = e.target.value;
    setForm({ ...form, RecordNumber: recNum });
    if (recNum) {
      const rec = records.find(r => String(r.RecordNumber) === String(recNum));
      if (rec) setForm(prev => ({ ...prev, RecordNumber: recNum, AmountPaid: rec.PackagePrice }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/payment', form);
      toast.success('Payment recorded!');
      setForm({ AmountPaid: '', PaymentDate: '', RecordNumber: '' });
      setBill(null);
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed');
    } finally { setLoading(false); }
  };

  const viewBill = async (recordNumber) => {
    try {
      const res = await api.get(`/payment/bill/${recordNumber}`);
      setBill(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Bill not found');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="text-3xl">💳</span>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Payment</h1>
          <p className="text-gray-500 text-sm">Record payments and view bills</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Record Payment</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Service Record *</label>
              <select className="input-field" value={form.RecordNumber} onChange={handleRecordSelect} required>
                <option value="">Select service record...</option>
                {records.map(r => (
                  <option key={r.RecordNumber} value={r.RecordNumber}>
                    #{r.RecordNumber} - {r.PlateNumber} | {r.PackageName} ({Number(r.PackagePrice).toLocaleString()} RWF)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Amount Paid (RWF) *</label>
              <input type="number" className="input-field" placeholder="Amount" value={form.AmountPaid}
                onChange={e => setForm({ ...form, AmountPaid: e.target.value })} required min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Payment Date *</label>
              <input type="date" className="input-field" value={form.PaymentDate}
                onChange={e => setForm({ ...form, PaymentDate: e.target.value })} required />
            </div>
            <button type="submit" disabled={loading} className="w-full btn-primary">
              {loading ? 'Processing...' : 'Record Payment'}
            </button>
          </form>
        </div>

        {/* Bill Preview */}
        {bill && (
          <div className="card border-2 border-blue-200">
            <div className="text-center border-b border-gray-200 pb-4 mb-4">
              <h2 className="text-xl font-bold text-blue-800">CWSMS</h2>
              <p className="text-gray-500 text-sm">SmartPark - Rubavu District</p>
              <p className="text-sm font-semibold mt-1">PAYMENT BILL</p>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Bill #</span><span className="font-semibold">{bill.PaymentNumber}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Plate</span><span className="font-mono font-semibold text-blue-700">{bill.PlateNumber}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Driver</span><span>{bill.DriverName}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Car Type</span><span>{bill.CarType} ({bill.CarSize})</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Phone</span><span>{bill.PhoneNumber}</span></div>
              <hr className="my-2" />
              <div className="flex justify-between"><span className="text-gray-500">Package</span><span className="font-semibold">{bill.PackageName}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Description</span><span>{bill.PackageDescription}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Service Date</span><span>{bill.ServiceDate?.split('T')[0] || bill.ServiceDate}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Payment Date</span><span>{bill.PaymentDate?.split('T')[0] || bill.PaymentDate}</span></div>
              <hr className="my-2" />
              <div className="flex justify-between text-lg font-bold text-green-700">
                <span>Amount Paid</span><span>{Number(bill.AmountPaid).toLocaleString()} RWF</span>
              </div>
            </div>
            <button onClick={() => window.print()} className="w-full btn-secondary mt-4">Print Bill</button>
          </div>
        )}
      </div>

      {/* Payments table */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">Payment History ({payments.length})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 text-left">
                <th className="px-3 py-2 font-medium">#</th>
                <th className="px-3 py-2 font-medium">Plate</th>
                <th className="px-3 py-2 font-medium">Driver</th>
                <th className="px-3 py-2 font-medium">Package</th>
                <th className="px-3 py-2 font-medium">Amount</th>
                <th className="px-3 py-2 font-medium">Date</th>
                <th className="px-3 py-2 font-medium">Bill</th>
              </tr>
            </thead>
            <tbody>
              {payments.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-8 text-gray-400">No payments recorded</td></tr>
              ) : payments.map(p => (
                <tr key={p.PaymentNumber} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-3 py-2 font-semibold">#{p.PaymentNumber}</td>
                  <td className="px-3 py-2 font-mono text-blue-600">{p.PlateNumber}</td>
                  <td className="px-3 py-2">{p.DriverName}</td>
                  <td className="px-3 py-2">{p.PackageName}</td>
                  <td className="px-3 py-2 font-bold text-green-600">{Number(p.AmountPaid).toLocaleString()} RWF</td>
                  <td className="px-3 py-2">{p.PaymentDate?.split('T')[0] || p.PaymentDate}</td>
                  <td className="px-3 py-2">
                    <button onClick={() => viewBill(p.RecordNumber)} className="text-xs bg-blue-100 text-blue-700 hover:bg-blue-200 px-2 py-1 rounded font-medium">View Bill</button>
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
