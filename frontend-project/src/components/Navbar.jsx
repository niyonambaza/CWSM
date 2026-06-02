import { NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const links = [
  { to: '/cars', label: 'Cars' },
  { to: '/packages', label: 'Packages' },
  { to: '/service-package', label: 'Service Package' },
  { to: '/payment', label: 'Payment' },
  { to: '/reports', label: 'Reports' },
];

export default function Navbar({ user }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const logout = async () => {
    await api.post('/auth/logout');
    toast.success('Logged out');
    window.location.href = '/login';
  };

  return (
    <nav className="bg-blue-800 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🚗</span>
            <span className="font-bold text-lg tracking-wide">CWSMS</span>
            <span className="hidden sm:inline text-blue-300 text-sm ml-2">MySQL</span>
          </div>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-1">
            {links.map(l => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive ? 'bg-blue-600 text-white' : 'text-blue-100 hover:bg-blue-700'
                  }`
                }
              >{l.label}</NavLink>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            <span className="text-blue-200 text-sm">👤 {user?.username}</span>
            <button onClick={logout} className="bg-red-500 hover:bg-red-600 text-white text-sm px-3 py-1.5 rounded-md font-medium transition-colors">
              Logout
            </button>
          </div>

          {/* Mobile menu button */}
          <button className="md:hidden p-2 rounded-md hover:bg-blue-700" onClick={() => setOpen(!open)}>
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={open ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-blue-900 px-4 py-3 space-y-1">
          {links.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2 rounded-md text-sm font-medium ${isActive ? 'bg-blue-600' : 'hover:bg-blue-700'}`
              }
            >{l.label}</NavLink>
          ))}
          <div className="border-t border-blue-700 pt-2 mt-2 flex items-center justify-between">
            <span className="text-blue-200 text-sm">👤 {user?.username}</span>
            <button onClick={logout} className="bg-red-500 hover:bg-red-600 text-white text-sm px-3 py-1.5 rounded-md">Logout</button>
          </div>
        </div>
      )}
    </nav>
  );
}
