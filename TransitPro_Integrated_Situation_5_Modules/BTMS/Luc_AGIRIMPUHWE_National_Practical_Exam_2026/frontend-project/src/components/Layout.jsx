import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Bus, Map, Calendar, Users, Ticket, BarChart2, Menu, X, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';

const navLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: BarChart2 },
  { to: '/buses', label: 'Buses', icon: Bus },
  { to: '/routes', label: 'Routes', icon: Map },
  { to: '/trips', label: 'Trips', icon: Calendar },
  { to: '/passengers', label: 'Passengers', icon: Users },
  { to: '/tickets', label: 'Tickets', icon: Ticket },
  { to: '/reports', label: 'Reports', icon: BarChart2 },
];

const breadcrumbMap = {
  '/dashboard': 'Dashboard',
  '/buses': 'Buses',
  '/routes': 'Routes',
  '/trips': 'Trips',
  '/passengers': 'Passengers',
  '/tickets': 'Tickets',
  '/reports': 'Reports',
};

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'You will be logged out of the system.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#1E0707',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, logout',
    });
    if (result.isConfirmed) {
      await logout();
      toast.success('Logged out successfully');
      navigate('/login');
    }
  };

  const initials = user?.username?.slice(0, 2).toUpperCase() || 'AD';
  const breadcrumb = breadcrumbMap[location.pathname] || 'Page';

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-primary text-white">
      <div className="px-6 py-5 border-b border-primary-light">
        <div className="flex items-center gap-2">
          <Bus size={24} className="text-white" />
          <div>
            <p className="font-bold text-white text-sm leading-tight">TransitPro Rwanda</p>
            <p className="text-gray-400 text-xs">Bus Ticket Management</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navLinks.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <Icon size={18} />
            <span className="text-sm">{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-primary-light">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-white text-xs font-bold">
            {initials}
          </div>
          <div>
            <p className="text-white text-sm font-medium">{user?.username}</p>
            <p className="text-gray-400 text-xs">Administrator</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-gray-300 hover:text-white text-sm transition-colors w-full"
        >
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-64 h-full">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex flex-col flex-1 min-w-0">
        <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-4 no-print">
          <button
            className="lg:hidden text-gray-500 hover:text-gray-700"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={22} />
          </button>
          <span className="text-gray-600 text-sm font-medium">{breadcrumb}</span>
          <div className="ml-auto flex items-center gap-2 text-sm text-gray-500">
            <User size={16} />
            <span>{user?.username}</span>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;