import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useState, useEffect } from 'react';
import Login from './pages/Login';
import Cars from './pages/Cars';
import Packages from './pages/Packages';
import ServicePackage from './pages/ServicePackage';
import Payment from './pages/Payment';
import Reports from './pages/Reports';
import Navbar from './components/Navbar';
import api from './api/axios';

function ProtectedRoute({ user, children }) {
  if (!user) return <Navigate to="/login" replace />;
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">{children}</main>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/auth/me')
      .then(r => setUser(r.data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-blue-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-blue-700 font-medium">Loading CWSMS...</p>
      </div>
    </div>
  );

  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login setUser={setUser} />} />
        <Route path="/" element={<ProtectedRoute user={user}><Reports /></ProtectedRoute>} />
        <Route path="/cars" element={<ProtectedRoute user={user}><Cars /></ProtectedRoute>} />
        <Route path="/packages" element={<ProtectedRoute user={user}><Packages /></ProtectedRoute>} />
        <Route path="/service-package" element={<ProtectedRoute user={user}><ServicePackage /></ProtectedRoute>} />
        <Route path="/payment" element={<ProtectedRoute user={user}><Payment /></ProtectedRoute>} />
        <Route path="/reports" element={<ProtectedRoute user={user}><Reports /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
