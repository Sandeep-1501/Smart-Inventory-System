import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { Sun, Moon, Bell, User, LogOut, Settings, ChevronDown, Search } from 'lucide-react';
import { productService } from '../services/api';

const Topbar = () => {
  const { darkMode, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [notificationCount, setNotificationCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000); // Fetch every 30 seconds
    return () => clearInterval(interval);
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfile(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await productService.getAll();
      const products = res.data || [];
      const today = new Date();
      const alerts = [];

      let expiredCount = 0;
      let expiringCount = 0;
      let lowStockCount = 0;

      products.forEach(p => {
        // Low Stock Alert
        if (p.quantity <= 5) {
          lowStockCount++;
        }

        // Expiry Alerts
        if (p.expiry_date) {
          const expDate = new Date(p.expiry_date);
          const diffTime = expDate - today;
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

          if (diffDays <= 0) {
            alerts.push({
              id: `expired-${p._id}`,
              type: 'expired',
              message: `${p.name} has expired`,
              product: p.name,
              severity: 'critical'
            });
            expiredCount++;
          } else if (diffDays <= 7) {
            alerts.push({
              id: `expiring-${p._id}`,
              type: 'expiring',
              message: `${p.name} expiring in ${diffDays} day(s)`,
              product: p.name,
              severity: 'warning',
              days: diffDays
            });
            expiringCount++;
          }
        }
      });

      setNotifications(alerts);
      setNotificationCount(expiredCount + expiringCount + lowStockCount);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    }
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
    }
  };

  const handleSearch = (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      navigate(`/admin/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  return (
    <header className="h-20 flex items-center justify-between px-8 bg-white dark:bg-dark-card border-b border-gray-200 dark:border-dark-border sticky top-0 z-10 shadow-sm">
      {/* Title & Tagline (Desktop & Mobile) */}
      {/* Search Bar (Desktop) */}
      <div className="flex-1 max-w-xl px-4 hidden md:flex items-center">
        <div className="w-full relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-admin-primary transition-colors duration-200">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            className="w-full pl-11 pr-4 py-2.5 bg-gray-100 dark:bg-dark-border/50 border border-transparent focus:bg-white dark:focus:bg-dark-border focus:border-admin-primary focus:ring-2 focus:ring-admin-primary/10 rounded-lg text-sm transition-all duration-200 text-admin-text dark:text-white placeholder-gray-500 dark:placeholder-gray-400 font-medium"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearch}
          />
        </div>
      </div>

      {/* Mobile Title */}
      <div className="md:hidden flex items-center">
        <h2 className="text-lg font-bold text-admin-text dark:text-white">Inventra</h2>
      </div>

      {/* Right Actions */}
      <div className="flex items-center space-x-2 ml-auto">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-border/50 font-medium transition-all duration-200"
          aria-label="Toggle dark mode"
          title={darkMode ? 'Light mode' : 'Dark mode'}
        >
          {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>

        {/* Notifications Dropdown */}
        <div ref={notifRef} className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfile(false);
            }}
            className="p-2.5 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-border/50 focus:outline-none transition-all duration-200 relative"
            title="Notifications"
          >
            <Bell className="h-5 w-5" />
            {notificationCount > 0 && (
              <span className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white shadow-md">
                {notificationCount > 9 ? '9+' : notificationCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown Menu */}
          {showNotifications && (
            <div className="absolute right-0 mt-3 w-96 bg-white dark:bg-dark-card rounded-lg shadow-lg border border-gray-200 dark:border-dark-border z-50">
              <div className="p-4 border-b border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-dark-border/30 rounded-t-lg">
                <h3 className="text-base font-semibold text-admin-text dark:text-white">
                  Notifications
                </h3>
                <p className="text-xs text-admin-text-secondary dark:text-gray-400 mt-1">
                  {notificationCount} alert{notificationCount !== 1 ? 's' : ''}
                </p>
              </div>

              <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                    <Bell className="h-8 w-8 mx-auto mb-2 opacity-40" />
                    <p className="text-sm font-medium">No alerts</p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-200 dark:divide-dark-border">
                    {notifications.map((notif) => (
                      <div
                        key={notif.id}
                        className={`p-4 hover:bg-gray-50 dark:hover:bg-dark-border/50 transition-colors border-l-4 ${
                          notif.severity === 'critical'
                            ? 'border-red-500 bg-red-50/50 dark:bg-red-900/10'
                            : 'border-yellow-500 bg-yellow-50/50 dark:bg-yellow-900/10'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p
                              className={`font-semibold text-sm ${
                                notif.severity === 'critical'
                                  ? 'text-red-700 dark:text-red-400'
                                  : 'text-yellow-700 dark:text-yellow-400'
                              }`}
                            >
                              {notif.type === 'expired' ? '⚠️ Expired' : '🕐 Expiring Soon'}
                            </p>
                            <p className="text-sm text-admin-text-secondary dark:text-gray-300 mt-1">
                              {notif.message}
                            </p>
                            {notif.days && (
                              <p className="text-xs text-admin-text-secondary dark:text-gray-400 mt-1">
                                {notif.days} day{notif.days !== 1 ? 's' : ''} remaining
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-3 border-t border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-dark-border/30 rounded-b-lg">
                <Link
                  to="/admin/alerts"
                  onClick={() => setShowNotifications(false)}
                  className="block text-center text-sm text-admin-primary dark:text-user-primary hover:text-admin-primary-light font-semibold transition-colors"
                >
                  View All Alerts →
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div ref={profileRef} className="relative">
          <button
            onClick={() => {
              setShowProfile(!showProfile);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-admin-text-secondary dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-border/50 transition-all duration-200"
          >
            <div className="h-9 w-9 rounded-lg bg-admin-hover dark:bg-green-900/30 flex items-center justify-center text-admin-primary dark:text-user-primary shadow-sm">
              <User className="h-5 w-5" />
            </div>
            <span className="text-sm font-semibold text-admin-text dark:text-white hidden sm:block">{user?.name || 'User'}</span>
            <ChevronDown className="h-4 w-4 text-gray-400 dark:text-gray-500" />
          </button>

          {/* Profile Dropdown Menu */}
          {showProfile && (
            <div className="absolute right-0 mt-3 w-56 bg-white dark:bg-dark-card rounded-lg shadow-lg border border-gray-200 dark:border-dark-border z-50">
              <div className="p-4 border-b border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-dark-border/30 rounded-t-lg">
                <p className="text-sm font-semibold text-admin-text dark:text-white">
                  {user?.name || 'User'}
                </p>
                <p className="text-xs text-admin-text-secondary dark:text-gray-400 mt-1">
                  Account
                </p>
              </div>

              <div className="py-2 space-y-1">
                <Link
                  to="/admin/settings"
                  onClick={() => setShowProfile(false)}
                  className="flex items-center px-4 py-2.5 text-sm font-medium text-admin-text-secondary dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-border/50 hover:text-admin-text dark:hover:text-white transition-colors"
                >
                  <Settings className="h-4 w-4 mr-3" />
                  Settings
                </Link>
              </div>

              <div className="p-2 border-t border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-dark-border/30 rounded-b-lg">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center px-4 py-2.5 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
                >
                  <LogOut className="h-4 w-4 mr-3" />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;
