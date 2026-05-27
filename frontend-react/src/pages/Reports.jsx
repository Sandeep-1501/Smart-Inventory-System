import React, { useState, useEffect } from 'react';
import { FileText, Download, BarChart2, CheckCircle, FileJson, Sheet } from 'lucide-react';
import { toast } from 'react-toastify';
import { reportService, productService, salesService } from '../services/api';
import { generatePDF, generateExcel, generateCSV } from '../utils/reportExport';

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedReportType, setSelectedReportType] = useState('daily');

  const [liveMetrics, setLiveMetrics] = useState({
    revenue: 0,
    profit: 0,
    netProfit: 0,
    loss: 0,
    expenses: 0,
    orders: 0,
    products_sold: 0
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [resProducts, resSales, resReports] = await Promise.all([
        productService.getAll(),
        salesService.getHistory(),
        reportService.getAll()
      ]);
      setProducts(resProducts.data || []);
      setSales(resSales.data || []);
      
      // We can mix old backend reports with new frontend ones, 
      // but let's just initialize with backend reports for history
      setReports(resReports.data || []);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load data for reports.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (sales.length > 0 || products.length > 0) {
      calculateLiveMetrics();
    }
  }, [sales, products, selectedReportType]);

  const calculateLiveMetrics = () => {
    const now = new Date();
    let startDate = new Date();
    if (selectedReportType === 'daily') startDate.setHours(0, 0, 0, 0);
    else if (selectedReportType === 'weekly') { startDate.setDate(now.getDate() - 7); startDate.setHours(0,0,0,0); }
    else if (selectedReportType === 'monthly') { startDate.setMonth(now.getMonth() - 1); startDate.setHours(0,0,0,0); }
    else if (selectedReportType === 'yearly') { startDate.setFullYear(now.getFullYear() - 1); startDate.setHours(0,0,0,0); }

    const filteredSales = sales.filter(s => new Date(s.timestamp || s.created_at) >= startDate);
    let totalRevenue = 0;
    let totalProfit = 0;
    let totalExpenses = 0;
    let totalProductsSold = 0;

    filteredSales.forEach(s => {
      const quantity = Number(s.quantity) || 0;
      const revenue = Number(s.total_price) || 0;
      
      totalRevenue += revenue;
      totalProductsSold += quantity;
      
      const p = products.find(prod => prod.product_id === s.product_id || prod._id === s.product_id);
      const costPrice = Number(p?.cost_price) || 0;
      const sellingPrice = quantity > 0 ? (revenue / quantity) : 0;
      
      const productProfit = (sellingPrice - costPrice) * quantity;
      totalProfit += productProfit;
      totalExpenses += costPrice * quantity;
    });

    const netProfit = totalRevenue > totalExpenses ? totalRevenue - totalExpenses : 0;
    const loss = totalExpenses > totalRevenue ? totalExpenses - totalRevenue : 0;

    setLiveMetrics({
      revenue: totalRevenue || 0,
      profit: totalProfit || 0,
      netProfit: netProfit || 0,
      loss: loss || 0,
      expenses: totalExpenses || 0,
      orders: filteredSales.length || 0,
      products_sold: totalProductsSold || 0
    });
  };

  const handleGenerateReport = () => {
    setGenerating(true);
    setTimeout(() => {
      const now = new Date();
      let startDate = new Date();
      if (selectedReportType === 'daily') startDate.setHours(0, 0, 0, 0);
      else if (selectedReportType === 'weekly') { startDate.setDate(now.getDate() - 7); startDate.setHours(0,0,0,0); }
      else if (selectedReportType === 'monthly') { startDate.setMonth(now.getMonth() - 1); startDate.setHours(0,0,0,0); }
      else if (selectedReportType === 'yearly') { startDate.setFullYear(now.getFullYear() - 1); startDate.setHours(0,0,0,0); }

      const totalSales = liveMetrics.revenue || 0;
      const totalOrders = liveMetrics.orders || 0;
      const totalProductsSold = liveMetrics.products_sold || 0;
      const profit = liveMetrics.profit || 0;
      const netProfit = liveMetrics.netProfit || 0;
      const loss = liveMetrics.loss || 0;
      const totalExpenses = liveMetrics.expenses || 0;

      // Top products
      const productSales = {};
      filteredSales.forEach(s => {
         if (!productSales[s.product_id]) {
            let cost = 0;
            const p = products.find(prod => prod.product_id === s.product_id || prod._id === s.product_id);
            if (p) cost = Number(p.cost_price) || 0;
            productSales[s.product_id] = { name: s.product_name, units_sold: 0, total_revenue: 0, cost };
         }
         productSales[s.product_id].units_sold += Number(s.quantity) || 0;
         productSales[s.product_id].total_revenue += Number(s.total_price) || 0;
      });

      const topProducts = Object.values(productSales)
        .sort((a, b) => b.total_revenue - a.total_revenue)
        .slice(0, 10);
        
      const lowStockProducts = products
        .filter(p => p.quantity <= 5)
        .map(p => ({ name: p.name, quantity: p.quantity }));

      const report = {
         _id: `generated_${Date.now()}`,
         date: `${now.toLocaleDateString()} (${selectedReportType})`,
         type: selectedReportType,
         revenue: totalSales,
         total_revenue: totalSales, // for table compatibility
         total_sales: totalSales,
         total_expenses: totalExpenses,
         net_profit: netProfit, // for table compatibility
         profit,
         loss,
         expiry_loss: loss, // mapped for table
         total_orders: totalOrders,
         total_products_sold: totalProductsSold,
         top_products: topProducts,
         low_stock_products: lowStockProducts
      };

      setReports(prev => [report, ...prev]);
      setGenerating(false);
      toast.success(`${selectedReportType.charAt(0).toUpperCase() + selectedReportType.slice(1)} report generated!`);
    }, 600);
  };

  const handleDownloadPDF = async (report) => {
    try {
      await generatePDF(report, selectedReportType);
      toast.success('PDF downloaded successfully!');
    } catch (error) {
      console.error('Error downloading PDF:', error);
      toast.error('Failed to download PDF');
    }
  };

  const handleDownloadExcel = async (report) => {
    try {
      await generateExcel(report, selectedReportType);
      toast.success('Excel file downloaded successfully!');
    } catch (error) {
      console.error('Error downloading Excel:', error);
      toast.error('Failed to download Excel file');
    }
  };

  const handleDownloadCSV = async (report) => {
    try {
      await generateCSV(report, selectedReportType);
      toast.success('CSV downloaded successfully!');
    } catch (error) {
      console.error('Error downloading CSV:', error);
      toast.error('Failed to download CSV');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white/50 dark:bg-dark-card/50 backdrop-blur pb-4 gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400 flex items-center">
             <BarChart2 className="w-8 h-8 mr-3 text-primary-500" />
             Reports & Analytics
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Generate, download, and analyze inventory reports in multiple formats.
          </p>
        </div>
        <div className="flex items-center gap-3 mt-4 sm:mt-0">
          <select 
            value={selectedReportType}
            onChange={(e) => setSelectedReportType(e.target.value)}
            className="p-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-medium"
          >
            <option value="daily">Daily Report</option>
            <option value="weekly">Weekly Report</option>
            <option value="monthly">Monthly Report</option>
            <option value="yearly">Yearly Report</option>
          </select>
          <button 
            onClick={handleGenerateReport} 
            disabled={generating}
            className="btn-primary flex items-center whitespace-nowrap"
          >
            {generating ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
            ) : (
              <CheckCircle className="w-5 h-5 mr-2" />
            )}
            Generate Report
          </button>
        </div>
      </div>

      {/* Live Data Overview Section */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Live Revenue</p>
          <h3 className="text-2xl font-black text-gray-900 dark:text-white">₹{liveMetrics.revenue.toFixed(2)}</h3>
        </div>
        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Live Profit</p>
          <h3 className="text-2xl font-black text-green-600 dark:text-green-400">₹{liveMetrics.profit.toFixed(2)}</h3>
        </div>
        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Live Loss</p>
          <h3 className="text-2xl font-black text-red-600 dark:text-red-400">₹{liveMetrics.loss.toFixed(2)}</h3>
        </div>
        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Total Orders</p>
          <h3 className="text-2xl font-black text-gray-900 dark:text-white">{liveMetrics.orders}</h3>
        </div>
        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Products Sold</p>
          <h3 className="text-2xl font-black text-gray-900 dark:text-white">{liveMetrics.products_sold}</h3>
        </div>
      </div>

      <div className="glass-card p-6 min-h-[500px] flex flex-col">
        {loading ? (
             <div className="flex flex-1 items-center justify-center">
               <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
             </div>
        ) : reports.length === 0 ? (
            <div className="flex flex-col flex-1 items-center justify-center text-gray-500 dark:text-gray-400">
              <FileText className="w-16 h-16 mb-4 text-gray-400" />
              <p className="text-lg">No reports generated yet.</p>
              <p className="text-sm mt-1">Click the "Generate Report" button to create one.</p>
            </div>
        ) : (
          <div className="overflow-x-auto flex-1">
             <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
               <thead className="bg-gray-50 dark:bg-gray-800/50">
                 <tr>
                   <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                   <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Net Profit</th>
                   <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Revenue</th>
                   <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Expenses</th>
                   <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Loss</th>
                   <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Download</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                 {reports.map((r) => (
                   <tr key={r._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30">
                     <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                       {r.date}
                     </td>
                     <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-green-600 dark:text-green-400">
                       ₹{(r.net_profit || 0).toFixed(2)}
                     </td>
                     <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                       ₹{(r.total_revenue || 0).toFixed(2)}
                     </td>
                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                       ₹{(r.total_expenses || 0).toFixed(2)}
                     </td>
                     <td className="px-6 py-4 whitespace-nowrap text-sm text-red-500">
                       ₹{(r.expiry_loss || 0).toFixed(2)}
                     </td>
                     <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex gap-2 justify-end">
                          <button 
                            onClick={() => handleDownloadPDF(r)} 
                            className="p-2 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors inline-flex items-center"
                            title="Download PDF"
                          >
                            <FileText className="w-5 h-5" />
                          </button>
                          <button 
                            onClick={() => handleDownloadExcel(r)} 
                            className="p-2 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors inline-flex items-center"
                            title="Download Excel"
                          >
                            <Sheet className="w-5 h-5" />
                          </button>
                          <button 
                            onClick={() => handleDownloadCSV(r)} 
                            className="p-2 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors inline-flex items-center"
                            title="Download CSV"
                          >
                            <FileJson className="w-5 h-5" />
                          </button>
                        </div>
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Reports;
