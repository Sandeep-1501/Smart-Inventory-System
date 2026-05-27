import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  AlertTriangle, 
  BarChart2, 
  Settings,
  LogOut,
  QrCode,
  Zap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { name: 'Dashboard',     path: '/admin',                icon: LayoutDashboard },
  { name: 'Products',      path: '/admin/products',       icon: Package },
  { name: 'Sales',         path: '/admin/sales',          icon: ShoppingCart },
  { name: 'QR Scanner',    path: '/admin/qr-scanner',     icon: QrCode },
  { name: 'Alerts',        path: '/admin/alerts',         icon: AlertTriangle },
  { name: 'Reports',       path: '/admin/reports',        icon: BarChart2 },
  { name: 'Settings',      path: '/admin/settings',       icon: Settings },
];

const Sidebar = () => {
  const { logout } = useAuth();

  return (
    <aside className="w-64 h-screen bg-white dark:bg-dark-card border-r border-gray-200 dark:border-dark-border flex flex-col transition-colors duration-300 sticky top-0 shadow-sm">
      {/* Logo Section */}
      <div className="h-20 flex items-center px-6 border-b border-gray-100 dark:border-dark-border bg-white dark:bg-dark-card">
        <div className="bg-gradient-to-br from-green-500 to-green-700 p-2.5 rounded-xl mr-3 shadow-lg shadow-green-500/20 transition-transform duration-200 hover:scale-105 flex items-center justify-center">
          <Zap className="h-6 w-6 text-white" strokeWidth={2.5} />
        </div>
        <div className="flex flex-col">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">
            Inventra<span className="text-green-600">.</span>
          </h1>
          <p className="text-xs text-gray-400 dark:text-gray-400 font-medium">Multi-Store Platform</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6 px-3 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.path === '/admin'}
              className={({ isActive }) => `
                flex items-center px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 relative group
                ${isActive 
                  ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 shadow-sm border border-green-100 dark:border-green-900/30' 
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-dark-border/30'}
              `}
            >
              {/* Active left indicator */}
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 bg-green-600 rounded-r-full opacity-0 group-[.active]:opacity-100 transition-opacity duration-200" />
              <Icon className="h-4.5 w-4.5 mr-3 flex-shrink-0 h-[18px] w-[18px]" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom actions */}
      <div className="p-4 border-t border-gray-100 dark:border-dark-border bg-white dark:bg-dark-card space-y-2">
        {/* Branding tag */}
        <div className="px-4 py-2 rounded-lg bg-green-50 dark:bg-green-900/10 border border-green-100 dark:border-green-900/20 mb-2">
          <p className="text-xs text-green-700 dark:text-green-400 font-semibold">Inventra Platform</p>
          <p className="text-xs text-gray-400 mt-0.5">v2.0 · Multi-Store Ready</p>
        </div>
        <button 
          onClick={logout}
          className="flex w-full items-center px-4 py-2.5 rounded-lg text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200 group"
        >
          <LogOut className="h-4.5 w-4.5 mr-3 group-hover:translate-x-0.5 transition-transform duration-200 h-[18px] w-[18px]" />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
