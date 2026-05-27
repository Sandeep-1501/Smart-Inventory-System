# Inventra – Intelligent Multi-Store Inventory Management Platform

## 🎯 Project Overview

Inventra is a **modern SaaS inventory management platform** designed for grocery, pharmacy, and electronics businesses. It provides intelligent inventory tracking, QR/barcode scanning, advanced analytics, profit/loss management, and smart alerts all in one unified dashboard.

### Key Features

#### 🏪 Multi-Store Support
- Support for **3 business types**: Grocery, Pharmacy, Electronics
- **Dynamic categories** based on store type:
  - **Grocery**: Fruits, Vegetables, Dairy, Bakery, Snacks
  - **Pharmacy**: Tablets, Syrups, Vitamins, First Aid, Personal Care
  - **Electronics**: Mobile, Laptop, Accessories, Smart Devices

#### 📷 QR/Barcode Product Scanner
- Camera-based QR/barcode scanning
- Auto-fill product details from scan
- One-click product entry
- Streamlined inventory addition process

#### 📊 Advanced Reports & Analytics
- **Report Types**: Daily, Weekly, Monthly, Yearly
- **Export Formats**: PDF, Excel, CSV
- Track:
  - Total Sales
  - Total Products Sold
  - Total Orders
  - Revenue Analysis
  - Profit & Loss
  - Top-Selling Products
  - Low Stock Products

#### 💰 Profit & Loss Analysis
- **Track Both Prices**:
  - Buying Price (Cost)
  - Selling Price (Retail)
- **Key Metrics**:
  - Revenue Tracking
  - Expense Management
  - Profit Trends
  - Loss Tracking
  - Profit Margin Analysis
  - Net Profit Calculation
- **Dashboard Visualizations**:
  - Revenue vs Expenses Charts
  - Profit & Loss Trends
  - Top Products by Revenue
  - Low Stock Alerts

#### 🔔 Smart Alerts System
- **Low Stock Alerts** (< 5 units)
- **Expiry Alerts** (7 days or less)
- **Expired Product Notifications** (immediate)
- **Out of Stock Alerts** (0 units)
- **Dismissible Alerts** with alert history
- Real-time notification system

#### 🎨 Modern SaaS Design
- **Color Scheme**: White + Green (#22c55e primary)
- **Design Elements**:
  - Rounded cards (12px, 16px radius)
  - Soft shadows for depth
  - Smooth animations and transitions
  - Clean spacing and typography
  - Responsive mobile-first design
  - Dark mode support
- **UI Components**:
  - Minimal sidebar navigation
  - Cleaner data tables
  - Professional card layouts
  - Better visual hierarchy
  - Smooth hover states

---

## 🛠️ Technology Stack

### Frontend
- **React** 19.2.4 - UI Framework
- **React Router** 7.13.2 - Client-side routing
- **Axios** 1.14.0 - HTTP client
- **Chart.js** 4.5.1 - Data visualization
- **Framer Motion** 12.38.0 - Animations
- **Lucide React** 1.7.0 - Icon library
- **html5-qrcode** 2.3.8 - QR code scanning
- **jsPDF** 2.5.1 - PDF generation
- **html2canvas** 1.4.1 - HTML to image conversion
- **xlsx** 0.18.5 - Excel file generation
- **React Toastify** 11.0.5 - Toast notifications

### Backend
- **FastAPI** 0.104.1 - Python web framework
- **Uvicorn** 0.24.0 - ASGI server
- **MongoDB** 4.6.0 - Document database
- **Motor** 3.3.2 - Async MongoDB driver
- **Pydantic** 1.10.13 - Data validation
- **JWT** - Authentication
- **reportlab** 4.0.9 - PDF generation
- **openpyxl** 3.1.2 - Excel files
- **pandas** 2.1.3 - Data processing
- **qrcode** 7.4.2 - QR code generation

---

## 📦 Installation & Setup

### Prerequisites
- Node.js 16+ and npm
- Python 3.8+
- MongoDB 4.4+

### Frontend Setup
```bash
cd frontend-react
npm install
npm run dev
```

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python main.py
```

---

## 📋 Project Structure

```
inventra/
├── frontend-react/          # React SPA
│   ├── src/
│   │   ├── pages/          # Page components
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Products.jsx
│   │   │   ├── QRScanner.jsx       # NEW: QR scanning
│   │   │   ├── Reports.jsx         # ENHANCED: Multi-format export
│   │   │   ├── ProfitLossAnalysis.jsx  # NEW: P&L dashboard
│   │   │   ├── Alerts.jsx          # ENHANCED: Smart alerts
│   │   │   └── ...
│   │   ├── components/     # Reusable components
│   │   │   ├── StoreTypeSelector.jsx   # NEW
│   │   │   ├── CategorySelector.jsx    # NEW
│   │   │   └── ...
│   │   ├── utils/          # Utility functions
│   │   │   ├── storeConfig.js       # NEW: Store categories
│   │   │   ├── reportExport.js      # NEW: Export functionality
│   │   │   └── ...
│   │   ├── design-system.css        # NEW: Modern SaaS theme
│   │   └── ...
│   └── package.json
│
└── backend/                 # FastAPI backend
    ├── models/
    │   └── models.py       # UPDATED: New models for features
    ├── routes/             # API endpoints
    ├── database/           # Database connection
    └── requirements.txt    # Python dependencies
```

---

## 🎯 Core Features by Module

### Store Management
- Select store type on login
- Store-specific category configuration
- Multi-store support for expansion

### Inventory Management
- Add products manually or via QR scan
- Track buying and selling prices
- Monitor stock levels
- Expiry date tracking
- Product categorization

### Scanning & Entry
- QR/barcode camera scanner
- Auto-fill product information
- Bulk product import
- Quick product creation

### Analytics & Reports
- Daily, weekly, monthly, yearly reports
- Export to PDF, Excel, CSV
- Revenue tracking
- Profit/Loss analysis
- Top products analysis
- Low stock warnings

### Financial Analysis
- Cost price vs selling price tracking
- Gross profit calculation
- Net profit after expenses
- Profit margin analysis
- Expense tracking
- Loss due to expiry

### Notifications & Alerts
- Real-time low stock alerts
- Expiry date warnings
- Out of stock notifications
- Dismissible alerts
- Alert history

---

## 🎨 Design System

### Color Palette
- **Primary Green**: #22c55e
- **Primary Dark**: #16a34a
- **Primary Light**: #dcfce7
- **Text Primary**: #0f172a
- **Text Secondary**: #64748b
- **Background**: #ffffff
- **Background Light**: #f8fafc

### Typography
- **Font**: Inter (system fallback: -apple-system, BlinkMacSystemFont, Segoe UI)
- **Font Sizes**: 12px - 32px
- **Font Weights**: 400, 500, 600, 700, 800

### Components
- **Border Radius**: 8px (sm), 12px (md), 16px (lg)
- **Shadows**: Soft shadows (0.04-0.08 opacity)
- **Spacing**: 4px, 8px, 12px, 16px, 20px, 24px

---

## 🚀 Getting Started Guide

### First Time Setup
1. **Create Account**: Sign up or login
2. **Select Store Type**: Choose between Grocery, Pharmacy, or Electronics
3. **Configure Store**: Set store name and preferences
4. **Add Products**: Manually enter or scan products
5. **Monitor**: Check dashboard for analytics and alerts

### Daily Workflow
1. **Check Alerts**: Review low stock and expiry warnings
2. **Scan Products**: Add new inventory using QR scanner
3. **Monitor Sales**: Track daily sales and revenue
4. **Review Reports**: Generate daily reports for analysis

### Weekly/Monthly
1. **Generate Reports**: Create comprehensive reports
2. **Analyze P&L**: Review profit and loss trends
3. **Export Data**: Download reports for accounting
4. **Plan Inventory**: Adjust stock based on trends

---

## 🔐 Security Features

- JWT authentication
- Password hashing with bcrypt
- Secure API endpoints
- Role-based access control (Admin/User)
- Data validation with Pydantic
- CORS protection

---

## 📱 Responsive Design

- **Desktop**: Full-featured dashboard
- **Tablet**: Optimized layout with collapsible sidebar
- **Mobile**: Touch-friendly interface with simplified navigation

---

## 🌙 Dark Mode

- System preference detection
- Manual toggle available
- Smooth transitions
- All components optimized for both themes

---

## 🤝 Support & Contribution

For support, contact: support@inventra.com

---

## 📄 License

Inventra - All Rights Reserved © 2026

---

## 🎓 Learning Resources

- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [React Documentation](https://react.dev)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Chart.js Documentation](https://www.chartjs.org/)

---

**Inventra v1.0** - Intelligent Multi-Store Inventory Management Platform
Transform your inventory management with AI-driven insights and smart automation.
