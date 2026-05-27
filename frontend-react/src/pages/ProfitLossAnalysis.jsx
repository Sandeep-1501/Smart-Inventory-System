import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, AlertCircle } from 'lucide-react';
import { productService, reportService, dashboardService } from '../services/api';
import { toast } from 'react-toastify';

const ProfitLossAnalysis = () => {
  const [metrics, setMetrics] = useState({
    totalRevenue: 0,
    totalExpenses: 0,
    totalProfit: 0,
    totalLoss: 0,
    profitMargin: 0,
    products: 0,
    expiredCount: 0,
  });

  const [chartData, setChartData] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPLAnalysis();
  }, []);

  const loadPLAnalysis = async () => {
    try {
      setLoading(true);

      // Get products and reports data
      const [productsRes, reportsRes, statsRes] = await Promise.all([
        productService.getAll(),
        reportService.getAll(),
        dashboardService.getStats(),
      ]);

      const products = productsRes.data || [];
      const reports = reportsRes.data || [];
      const stats = statsRes.data || {};

      // Calculate metrics
      const totalRevenue = products.reduce((sum, p) => sum + ((p.retail_price || 0) * (p.units_sold || 0)), 0);
      const totalExpenses = products.reduce((sum, p) => sum + ((p.cost_price || 0) * (p.units_sold || 0)), 0);

      const netProfit = totalRevenue > totalExpenses ? totalRevenue - totalExpenses : 0;
      const totalLoss = totalExpenses > totalRevenue ? totalExpenses - totalRevenue : 0;
      const totalProfit = totalRevenue - totalExpenses; // Used for "Gross Profit" to show negative if needed
      const profitMargin = totalRevenue > 0 ? ((netProfit / totalRevenue) * 100).toFixed(2) : 0;

      setMetrics({
        totalRevenue: Math.round(totalRevenue),
        totalExpenses: Math.round(totalExpenses),
        totalProfit: Math.round(totalProfit),
        totalLoss: Math.round(totalLoss),
        netProfit: Math.round(netProfit),
        profitMargin: parseFloat(profitMargin),
        products: products.length,
        expiredCount: products.filter(p => p.status === 'EXPIRED').length,
      });

      // Prepare chart data from reports
      if (reports.length > 0) {
        const reportsData = reports.slice(-7).map(r => ({
          date: r.date,
          revenue: r.total_revenue || 0,
          expenses: r.total_expenses || 0,
          profit: (r.total_revenue || 0) - (r.total_expenses || 0),
          loss: r.expiry_loss || 0,
        }));
        setChartData(reportsData);
      }

      // Top Products by revenue
      const sortedByRevenue = [...products]
        .sort((a, b) => ((b.retail_price || 0) * (b.units_sold || 0)) - ((a.retail_price || 0) * (a.units_sold || 0)))
        .slice(0, 5);
      setTopProducts(sortedByRevenue);

      // Category Sales for Bar Chart
      const categorySalesData = [];
      const catMap = {};
      products.forEach(p => {
         const cat = p.category || 'Other';
         if (!catMap[cat]) catMap[cat] = 0;
         catMap[cat] += ((p.retail_price || 0) * (p.units_sold || 0));
      });
      Object.keys(catMap).forEach(k => {
         categorySalesData.push({ name: k, sales: catMap[k] });
      });

      // Low stock products
      const lowStock = products.filter(p => p.quantity <= 5).slice(0, 5);
      setLowStockProducts(lowStock);

      setMetrics(prev => ({ ...prev, categorySalesData, pieData: [
         { name: 'Profit', value: totalProfit > 0 ? totalProfit : 0, color: '#22c55e' },
         { name: 'Loss', value: totalLoss, color: '#ef4444' },
         { name: 'Expenses', value: totalExpenses, color: '#f59e0b' }
      ]}));

    } catch (error) {
      console.error('Failed to load P&L analysis:', error);
      toast.error('Failed to load profit & loss data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          💰 Profit & Loss Analysis
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2">
          Track revenue, expenses, profit, and loss metrics
        </p>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Revenue"
          value={`₹${metrics.totalRevenue.toLocaleString()}`}
          icon={<DollarSign className="w-6 h-6" />}
          color="green"
        />
        <MetricCard
          title="Total Expenses"
          value={`₹${metrics.totalExpenses.toLocaleString()}`}
          icon={<TrendingDown className="w-6 h-6" />}
          color="red"
        />
        <MetricCard
          title="Gross Profit"
          value={`₹${metrics.totalProfit.toLocaleString()}`}
          icon={<TrendingUp className="w-6 h-6" />}
          color={metrics.totalProfit >= 0 ? 'green' : 'red'}
        />
        <MetricCard
          title="Net Profit"
          value={`₹${metrics.netProfit.toLocaleString()}`}
          icon={<DollarSign className="w-6 h-6" />}
          color={metrics.netProfit >= 0 ? 'green' : 'red'}
          subtitle={`${metrics.profitMargin}% margin`}
        />
      </div>

      {/* Charts */}
      {chartData.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue vs Expenses Trend */}
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Revenue vs Expenses Trend
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke="#22c55e" strokeWidth={2} name="Revenue" />
                <Line type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={2} name="Expenses" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Profit & Loss Trend */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
              Profit & Loss Trend
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="date" stroke="#9ca3af" axisLine={false} tickLine={false} />
                <YAxis stroke="#9ca3af" axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#fff', border: 'none', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Legend />
                <Bar dataKey="profit" fill="#22c55e" name="Profit" radius={[4, 4, 0, 0]} />
                <Bar dataKey="loss" fill="#ef4444" name="Loss" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Advanced Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Financial Distribution Pie Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Financial Distribution</h3>
          {metrics.pieData ? (
             <ResponsiveContainer width="100%" height={300}>
               <PieChart>
                 <Pie
                   data={metrics.pieData}
                   cx="50%"
                   cy="50%"
                   innerRadius={60}
                   outerRadius={100}
                   paddingAngle={5}
                   dataKey="value"
                 >
                   {metrics.pieData.map((entry, index) => (
                     <Cell key={`cell-${index}`} fill={entry.color} />
                   ))}
                 </Pie>
                 <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                 <Legend verticalAlign="bottom" height={36}/>
               </PieChart>
             </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-gray-500">No data</div>
          )}
        </div>

        {/* Category Sales Bar Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Category Sales</h3>
          {metrics.categorySalesData && metrics.categorySalesData.length > 0 ? (
             <ResponsiveContainer width="100%" height={300}>
               <BarChart data={metrics.categorySalesData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                 <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e5e7eb" />
                 <XAxis type="number" stroke="#9ca3af" axisLine={false} tickLine={false} />
                 <YAxis dataKey="name" type="category" width={100} stroke="#9ca3af" axisLine={false} tickLine={false} />
                 <Tooltip contentStyle={{ background: '#fff', border: 'none', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                 <Bar dataKey="sales" fill="#3b82f6" radius={[0, 4, 4, 0]} name="Sales (₹)" />
               </BarChart>
             </ResponsiveContainer>
          ) : (
             <div className="flex items-center justify-center h-[300px] text-gray-500">No category sales data</div>
          )}
        </div>
      </div>

      {/* Top Products & Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products by Revenue */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-600" />
            Top Selling Products
          </h3>
          <div className="space-y-3">
            {topProducts.length === 0 ? (
              <p className="text-sm text-gray-500">No sales data available</p>
            ) : (
              topProducts.map((product, idx) => {
                const revenue = (product.retail_price || 0) * (product.units_sold || 0);
                const cost = (product.cost_price || 0) * (product.quantity || 0);
                const profit = revenue - cost;
                return (
                  <div key={idx} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{product.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{product.category}</p>
                      </div>
                      <span className="text-sm font-semibold text-green-600">₹{revenue.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-xs text-gray-600 dark:text-gray-300">
                      <span>Units: {product.units_sold || 0}</span>
                      <span>Profit: ₹{profit.toLocaleString()}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Low Stock Alert */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            Low Stock Products
          </h3>
          <div className="space-y-3">
            {lowStockProducts.length === 0 ? (
              <p className="text-sm text-gray-500">All products are well stocked</p>
            ) : (
              lowStockProducts.map((product, idx) => (
                <div key={idx} className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{product.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{product.category}</p>
                    </div>
                    <span className="text-sm font-semibold text-red-600 dark:text-red-400">{product.quantity} units</span>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-300">
                    Cost: ₹{(product.cost_price || 0).toLocaleString()} | Sale: ₹{(product.retail_price || 0).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <p className="text-sm text-gray-600 dark:text-gray-300">Total Products</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{metrics.products}</p>
          </div>
          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <p className="text-sm text-gray-600 dark:text-gray-300">Expired Items</p>
            <p className="text-2xl font-bold text-red-600">{metrics.expiredCount}</p>
          </div>
          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <p className="text-sm text-gray-600 dark:text-gray-300">Profit Margin</p>
            <p className="text-2xl font-bold text-green-600">{metrics.profitMargin}%</p>
          </div>
          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <p className="text-sm text-gray-600 dark:text-gray-300">Total Loss</p>
            <p className="text-2xl font-bold text-red-600">₹{metrics.totalLoss.toLocaleString()}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricCard = ({ title, value, icon, color, subtitle }) => {
  const colorMap = {
    green: 'bg-green-50 border-green-200 text-green-600',
    red: 'bg-red-50 border-red-200 text-red-600',
    blue: 'bg-blue-50 border-blue-200 text-blue-600',
  };

  return (
    <div className={`${colorMap[color]} border rounded-lg p-4`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-300">{title}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">{value}</p>
          {subtitle && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-lg ${color === 'green' ? 'bg-green-100' : color === 'red' ? 'bg-red-100' : 'bg-blue-100'}`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

export default ProfitLossAnalysis;
