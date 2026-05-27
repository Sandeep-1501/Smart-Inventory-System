/**
 * Report Export Utilities for Inventra
 * Supports PDF, Excel, and CSV exports
 */

import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import * as XLSX from 'xlsx';

/**
 * Generate PDF report
 */
export const generatePDF = async (reportData, reportType = 'daily') => {
  try {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    let yPos = 15;

    // Header
    doc.setFontSize(24);
    doc.setFont(undefined, 'bold');
    doc.text('Inventra Report', pageWidth / 2, yPos, { align: 'center' });
    yPos += 15;

    // Report Info
    doc.setFontSize(11);
    doc.setFont(undefined, 'normal');
    const reportDate = new Date().toLocaleDateString();
    doc.text(`Report Type: ${reportType.charAt(0).toUpperCase() + reportType.slice(1)}`, 15, yPos);
    yPos += 8;
    doc.text(`Generated: ${reportDate}`, 15, yPos);
    yPos += 15;

    // Report Details
    doc.setFontSize(13);
    doc.setFont(undefined, 'bold');
    doc.text('Summary', 15, yPos);
    yPos += 10;

    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');

    const safeNum = (val) => Number(val) || 0;

    const reportContent = [
      ['Total Sales', `Rs. ${safeNum(reportData.total_sales).toFixed(2)}`],
      ['Total Revenue', `Rs. ${safeNum(reportData.revenue).toFixed(2)}`],
      ['Total Products Sold', String(safeNum(reportData.total_products_sold))],
      ['Total Orders', String(safeNum(reportData.total_orders))],
      ['Total Profit', `Rs. ${safeNum(reportData.profit).toFixed(2)}`],
      ['Loss', `Rs. ${safeNum(reportData.loss).toFixed(2)}`],
      ['Total Expenses', `Rs. ${safeNum(reportData.total_expenses).toFixed(2)}`],
      ['Net Profit', `Rs. ${safeNum(reportData.net_profit).toFixed(2)}`],
    ];

    reportContent.forEach(([label, value]) => {
      doc.text(label, 15, yPos);
      doc.text(value, 120, yPos);
      yPos += 8;
    });

    yPos += 10;

    // Top Products
    if (reportData.top_products && reportData.top_products.length > 0) {
      doc.setFontSize(13);
      doc.setFont(undefined, 'bold');
      doc.text('Top Selling Products', 15, yPos);
      yPos += 10;

      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');

      reportData.top_products.slice(0, 5).forEach((product, idx) => {
        doc.text(
          `${idx + 1}. ${product.name} - Sold: ${product.units_sold} units`,
          15,
          yPos
        );
        yPos += 7;
      });

      yPos += 5;
    }

    // Low Stock Products
    if (reportData.low_stock_products && reportData.low_stock_products.length > 0) {
      doc.setFontSize(13);
      doc.setFont(undefined, 'bold');
      doc.text('Low Stock Products', 15, yPos);
      yPos += 10;

      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');

      reportData.low_stock_products.slice(0, 5).forEach((product, idx) => {
        doc.text(
          `${idx + 1}. ${product.name} - Stock: ${product.quantity} units`,
          15,
          yPos
        );
        yPos += 7;
      });
    }

    // Footer
    doc.setFontSize(9);
    doc.setFont(undefined, 'italic');
    doc.text(
      'Inventra - Intelligent Multi-Store Inventory Management Platform',
      pageWidth / 2,
      pageHeight - 10,
      { align: 'center' }
    );

    const filename = `Inventra-${reportType}-Report-${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(filename);

    return { success: true, filename };
  } catch (error) {
    console.error('PDF generation error:', error);
    throw error;
  }
};

/**
 * Generate Excel report
 */
export const generateExcel = (reportData, reportType = 'daily') => {
  try {
    const workbook = XLSX.utils.book_new();

    // Summary Sheet
    const summaryData = [
      ['Inventra Report', `${reportType.charAt(0).toUpperCase() + reportType.slice(1)}`],
      ['Generated', new Date().toLocaleDateString()],
      ['', ''],
      ['Metric', 'Value'],
      ['Total Sales', Number(reportData.total_sales) || 0],
      ['Total Revenue', Number(reportData.revenue) || 0],
      ['Total Products Sold', Number(reportData.total_products_sold) || 0],
      ['Total Orders', Number(reportData.total_orders) || 0],
      ['Total Profit', Number(reportData.profit) || 0],
      ['Loss', Number(reportData.loss) || 0],
      ['Total Expenses', Number(reportData.total_expenses) || 0],
      ['Net Profit', Number(reportData.net_profit) || 0],
    ];

    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

    // Top Products Sheet
    if (reportData.top_products && reportData.top_products.length > 0) {
      const topProductsData = [
        ['Product Name', 'Units Sold', 'Revenue', 'Profit'],
        ...reportData.top_products.map((p) => [
          p.name,
          p.units_sold,
          p.total_revenue || 0,
          (p.total_revenue || 0) - (p.cost * p.units_sold || 0),
        ]),
      ];

      const topSheet = XLSX.utils.aoa_to_sheet(topProductsData);
      XLSX.utils.book_append_sheet(workbook, topSheet, 'Top Products');
    }

    // Low Stock Sheet
    if (reportData.low_stock_products && reportData.low_stock_products.length > 0) {
      const lowStockData = [
        ['Product Name', 'Current Stock', 'Threshold', 'Status'],
        ...reportData.low_stock_products.map((p) => [
          p.name,
          p.quantity,
          5,
          p.quantity <= 5 ? 'Low' : 'Critical',
        ]),
      ];

      const lowSheet = XLSX.utils.aoa_to_sheet(lowStockData);
      XLSX.utils.book_append_sheet(workbook, lowSheet, 'Low Stock');
    }

    const filename = `Inventra-${reportType}-Report-${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, filename);

    return { success: true, filename };
  } catch (error) {
    console.error('Excel generation error:', error);
    throw error;
  }
};

/**
 * Generate CSV report
 */
export const generateCSV = (reportData, reportType = 'daily') => {
  try {
    const rows = [
      ['Inventra Report'],
      [`Report Type,${reportType.charAt(0).toUpperCase() + reportType.slice(1)}`],
      [`Generated,${new Date().toLocaleDateString()}`],
      [],
      ['Summary Metrics'],
      ['Metric', 'Value'],
      ['Total Sales', Number(reportData.total_sales) || 0],
      ['Total Revenue', Number(reportData.revenue) || 0],
      ['Total Products Sold', Number(reportData.total_products_sold) || 0],
      ['Total Orders', Number(reportData.total_orders) || 0],
      ['Total Profit', Number(reportData.profit) || 0],
      ['Loss', Number(reportData.loss) || 0],
      ['Total Expenses', Number(reportData.total_expenses) || 0],
      ['Net Profit', Number(reportData.net_profit) || 0],
    ];

    // Top Products
    if (reportData.top_products && reportData.top_products.length > 0) {
      rows.push([]);
      rows.push(['Top Selling Products']);
      rows.push(['Product Name', 'Units Sold', 'Revenue', 'Profit']);

      reportData.top_products.forEach((p) => {
        rows.push([
          p.name,
          p.units_sold,
          p.total_revenue || 0,
          (p.total_revenue || 0) - (p.cost * p.units_sold || 0),
        ]);
      });
    }

    // Low Stock Products
    if (reportData.low_stock_products && reportData.low_stock_products.length > 0) {
      rows.push([]);
      rows.push(['Low Stock Products']);
      rows.push(['Product Name', 'Current Stock', 'Threshold', 'Status']);

      reportData.low_stock_products.forEach((p) => {
        rows.push([
          p.name,
          p.quantity,
          5,
          p.quantity <= 5 ? 'Low' : 'Critical',
        ]);
      });
    }

    const csvContent = rows.map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const filename = `Inventra-${reportType}-Report-${new Date().toISOString().split('T')[0]}.csv`;
    link.setAttribute('href', URL.createObjectURL(blob));
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    return { success: true, filename };
  } catch (error) {
    console.error('CSV generation error:', error);
    throw error;
  }
};
