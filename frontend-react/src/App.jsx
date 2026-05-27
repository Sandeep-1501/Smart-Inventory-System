import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

import Layout from './components/Layout';
import LoadingScreen from './components/LoadingScreen';
import Login from './pages/Login';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Sales from './pages/Sales';
import Reports from './pages/Reports';
import Alerts from './pages/Alerts';
import Settings from './pages/Settings';
import QRScanner from './pages/QRScanner';
import UserLayout from './user/UserLayout';
import Home from './user/pages/Home';
import Cart from './user/pages/Cart';
import Orders from './user/pages/Orders';
import CheckoutSuccess from './user/pages/CheckoutSuccess';
import Categories from './user/pages/Categories';
import Wishlist from './user/pages/Wishlist';
import Profile from './user/pages/Profile';
import Help from './user/pages/Help';

/* ── Auth-aware route guard ── */
const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />;
  }
  return children;
};

function App() {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <Routes>
            {/* ── Landing page ── */}
            <Route path="/landing" element={<LandingPage />} />

            {/* ── Auth ── */}
            <Route path="/login" element={<Login />} />

            {/* ── Customer-facing routes (role: user) ── */}
            <Route
              path="/"
              element={
                <ProtectedRoute requiredRole="user">
                  <UserLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Home />} />
              <Route path="cart"       element={<Cart />} />
              <Route path="success"    element={<CheckoutSuccess />} />
              <Route path="orders"     element={<Orders />} />
              <Route path="categories" element={<Categories />} />
              <Route path="wishlist"   element={<Wishlist />} />
              <Route path="profile"    element={<Profile />} />
              <Route path="help"       element={<Help />} />
            </Route>

            {/* /home → alias for user dashboard */}
            <Route path="/home" element={<Navigate to="/" replace />} />

            {/* ── Admin dashboard routes (role: admin) ── */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute requiredRole="admin">
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="products" element={<Products />} />
              <Route path="sales"    element={<Sales />} />
              <Route path="alerts"   element={<Alerts />} />
              <Route path="reports"  element={<Reports />} />
              <Route path="qr-scanner" element={<QRScanner />} />
              <Route path="settings" element={<Settings />} />
            </Route>

            {/* ── Fallback → landing page ── */}
            <Route path="*" element={<Navigate to="/landing" replace />} />
          </Routes>

          <ToastContainer position="top-right" autoClose={3000} />
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;
