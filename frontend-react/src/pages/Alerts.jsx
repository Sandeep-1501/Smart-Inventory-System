import React, { useState, useEffect } from 'react';
import { AlertTriangle, Clock, TrendingDown, Package, Bell, X } from 'lucide-react';
import { toast } from 'react-toastify';
import { productService } from '../services/api';

const Alerts = () => {
  const [alerts, setAlerts] = useState({
    expiry: [],
    expired: [],
    lowStock: [],
    outOfStock: [],
  });
  const [loading, setLoading] = useState(true);
  const [dismissedAlerts, setDismissedAlerts] = useState([]);

  useEffect(() => {
    fetchAlertData();
    // Refresh alerts every 5 minutes
    const interval = setInterval(fetchAlertData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchAlertData = async () => {
    try {
      setLoading(true);
      const res = await productService.getAll();
      const products = res.data || [];

      const today = new Date();
      const newAlerts = {
        expiry: [],
        expired: [],
        lowStock: [],
        outOfStock: [],
      };

      let toastExpiryCount = 0;
      let toastExpiredCount = 0;
      let toastLowStockCount = 0;
      let toastOutOfStockCount = 0;

      products.forEach((p) => {
        const alertId = p._id;

        // Out of Stock
        if (p.quantity === 0) {
          newAlerts.outOfStock.push(p);
          if (!dismissedAlerts.includes(`outOfStock-${alertId}`)) {
            toastOutOfStockCount++;
          }
        }
        // Low Stock
        else if (p.quantity <= 5) {
          newAlerts.lowStock.push(p);
          if (!dismissedAlerts.includes(`lowStock-${alertId}`)) {
            toastLowStockCount++;
          }
        }

        // Expiry Logic
        const storeType = (p.store_type || '').toLowerCase().trim();
        if (p.expiry_date && storeType !== 'electronics') {
          const expDate = new Date(p.expiry_date);
          const diffTime = expDate - today;
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

          if (diffDays <= 0) {
            newAlerts.expired.push({ ...p, days: Math.abs(diffDays) });
            if (!dismissedAlerts.includes(`expired-${alertId}`)) {
              toastExpiredCount++;
            }
          } else if (diffDays <= 7) {
            newAlerts.expiry.push({ ...p, days: diffDays });
            if (!dismissedAlerts.includes(`expiry-${alertId}`)) {
              toastExpiryCount++;
            }
          }
        }
      });

      if (toastOutOfStockCount > 0) {
        toast.error(`⚠️ ${toastOutOfStockCount} product(s) out of stock!`);
      }
      if (toastExpiredCount > 0) {
        toast.error(`❌ ${toastExpiredCount} product(s) have expired!`);
      }
      if (toastExpiryCount > 0) {
        toast.warning(`⏰ ${toastExpiryCount} product(s) expiring soon!`);
      }
      if (toastLowStockCount > 0) {
        toast.info(`📦 ${toastLowStockCount} product(s) low stock!`);
      }

      setAlerts(newAlerts);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load alerts.');
    } finally {
      setLoading(false);
    }
  };

  const dismissAlert = (alertId) => {
    setDismissedAlerts([...dismissedAlerts, alertId]);
  };

  const AlertItemCard = ({ item, type, onDismiss, icon, bgColor, textColor }) => (
    <div className={`p-4 ${bgColor} rounded-lg border border-current flex justify-between items-start gap-3`}>
      <div className="flex items-start gap-3 flex-1">
        <div className={`p-2 rounded-lg ${textColor} bg-opacity-10`}>{icon}</div>
        <div className="flex-1">
          <p className={`font-semibold ${textColor}`}>{item.name}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{item.category || 'General'}</p>
        </div>
      </div>
      <button
        onClick={() => onDismiss(`${type}-${item._id}`)}
        className="p-1 hover:bg-black/10 rounded-lg transition-colors"
        title="Dismiss alert"
      >
        <X size={16} className={textColor} />
      </button>
    </div>
  );

  const totalAlerts =
    alerts.expired.length + alerts.expiry.length + alerts.lowStock.length + alerts.outOfStock.length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start bg-transparent pb-6 mt-2">
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <div className="bg-red-50 dark:bg-red-900/30 p-2.5 rounded-xl shadow-inner border border-red-200 dark:border-red-800">
              <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
                Smart Alerts & Notifications
              </h1>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 font-medium">
                {totalAlerts === 0
                  ? '✅ All systems operational - no alerts'
                  : `${totalAlerts} active alert(s) - review critical warnings`}
              </p>
            </div>
          </div>
        </div>
        {totalAlerts > 0 && (
          <div className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-900/30 rounded-lg border border-red-200 dark:border-red-800">
            <Bell className="w-5 h-5 text-red-600 dark:text-red-400" />
            <span className="font-bold text-red-600 dark:text-red-400">{totalAlerts}</span>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Out of Stock Alerts */}
          {alerts.outOfStock.length > 0 && (
            <div className="glass-card p-6 border-l-4 border-red-600">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center mb-4">
                <AlertTriangle className="w-5 h-5 text-red-600 mr-2" />
                Out of Stock ({alerts.outOfStock.length})
              </h3>
              <div className="space-y-3">
                {alerts.outOfStock
                  .filter((item) => !dismissedAlerts.includes(`outOfStock-${item._id}`))
                  .map((item) => (
                    <AlertItemCard
                      key={item._id}
                      item={item}
                      type="outOfStock"
                      onDismiss={dismissAlert}
                      icon={<Package className="w-4 h-4 text-red-600" />}
                      bgColor="bg-red-50 dark:bg-red-900/10"
                      textColor="text-red-600 dark:text-red-400"
                    />
                  ))}
              </div>
            </div>
          )}

          {/* Expired Products */}
          {alerts.expired.length > 0 && (
            <div className="glass-card p-6 border-l-4 border-red-500">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center mb-4">
                <AlertTriangle className="w-5 h-5 text-red-500 mr-2" />
                Expired Products ({alerts.expired.length})
              </h3>
              <div className="space-y-3">
                {alerts.expired
                  .filter((item) => !dismissedAlerts.includes(`expired-${item._id}`))
                  .map((item) => (
                    <div key={item._id} className="p-4 bg-red-50 dark:bg-red-900/10 rounded-lg border border-red-200 dark:border-red-800 flex justify-between items-start">
                      <div className="flex-1">
                        <p className="font-semibold text-red-700 dark:text-red-400">{item.name}</p>
                        <p className="text-xs text-red-600 dark:text-red-500">
                          Stock: {item.quantity} | Expired {item.days} day(s) ago
                        </p>
                      </div>
                      <button
                        onClick={() => dismissAlert(`expired-${item._id}`)}
                        className="p-1 hover:bg-red-200 dark:hover:bg-red-800 rounded-lg transition-colors"
                      >
                        <X size={16} className="text-red-600 dark:text-red-400" />
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Expiring Soon */}
          {alerts.expiry.length > 0 && (
            <div className="glass-card p-6 border-l-4 border-yellow-500">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center mb-4">
                <Clock className="w-5 h-5 text-yellow-500 mr-2" />
                Expiring Soon - Next 7 Days ({alerts.expiry.length})
              </h3>
              <div className="space-y-3">
                {alerts.expiry
                  .filter((item) => !dismissedAlerts.includes(`expiry-${item._id}`))
                  .map((item) => (
                    <AlertItemCard
                      key={item._id}
                      item={item}
                      type="expiry"
                      onDismiss={dismissAlert}
                      icon={<Clock className="w-4 h-4 text-yellow-500" />}
                      bgColor="bg-yellow-50 dark:bg-yellow-900/10"
                      textColor="text-yellow-600 dark:text-yellow-400"
                    />
                  ))}
              </div>
            </div>
          )}

          {/* Low Stock */}
          {alerts.lowStock.length > 0 && (
            <div className="glass-card p-6 border-l-4 border-blue-500">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center mb-4">
                <TrendingDown className="w-5 h-5 text-blue-500 mr-2" />
                Low Stock Warnings - 5 or Less ({alerts.lowStock.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {alerts.lowStock
                  .filter((item) => !dismissedAlerts.includes(`lowStock-${item._id}`))
                  .map((item) => (
                    <div
                      key={item._id}
                      className="p-4 bg-blue-50 dark:bg-blue-900/10 rounded-lg border border-blue-200 dark:border-blue-800 flex justify-between items-center"
                    >
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900 dark:text-white">{item.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{item.category}</p>
                      </div>
                      <button
                        onClick={() => dismissAlert(`lowStock-${item._id}`)}
                        className="p-1 ml-2 hover:bg-blue-200 dark:hover:bg-blue-800 rounded-lg transition-colors"
                      >
                        <X size={16} className="text-blue-600 dark:text-blue-400" />
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* No Alerts */}
          {totalAlerts === 0 && (
            <div className="glass-card p-12 text-center">
              <Bell className="w-16 h-16 mx-auto text-green-600 dark:text-green-400 mb-4 opacity-50" />
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">All Systems Operational</h3>
              <p className="text-gray-600 dark:text-gray-400">No active alerts. Your inventory is healthy!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Alerts;
