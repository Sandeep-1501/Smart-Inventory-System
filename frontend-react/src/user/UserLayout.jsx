import React, { useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import CartDrawer from './components/CartDrawer';
import { useAuth } from '../context/AuthContext';
import { ToastContainer } from 'react-toastify';
import { useCallback } from 'react';

const UserLayout = () => {
  const { user, loading } = useAuth();
  const [cartOpen, setCartOpen] = useState(false);

  const getCart    = () => JSON.parse(localStorage.getItem('cart') || '[]');
  const saveCart   = useCallback((items) => {
    localStorage.setItem('cart', JSON.stringify(items));
    window.dispatchEvent(new Event('cartUpdated'));
  }, []);

  const updateQuantity = useCallback((idx, delta) => {
    const cart = getCart();
    const nq = cart[idx].cartQuantity + delta;
    if (nq < 1) return;
    if (nq > cart[idx].quantity) return;
    cart[idx].cartQuantity = nq;
    saveCart(cart);
  }, [saveCart]);

  const removeItem = useCallback((idx) => {
    const cart = getCart();
    cart.splice(idx, 1);
    saveCart(cart);
  }, [saveCart]);

  if (loading) {
    return (
      <div style={{ display:'flex',height:'100vh',alignItems:'center',justifyContent:'center',background:'linear-gradient(135deg, #f0fdf4 0%, #ffffff 100%)' }}>
        <div style={{ textAlign:'center' }}>
          <div style={{ fontSize:'2.8rem',marginBottom:20 }}>📦</div>
          <div style={{ fontSize:'1.2rem',fontWeight:800,color:'#16a34a',marginBottom:12,fontFamily:'Inter, sans-serif' }}>Inventra</div>
          <div style={{ width:48,height:48,borderRadius:'50%',border:'4px solid #22c55e',
            borderTopColor:'transparent',animation:'spin 1s linear infinite',margin:'0 auto',boxShadow:'0 0 12px rgba(34,197,94,.3)' }} />
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      </div>
    );
  }

  if (!user)              return <Navigate to="/login"  replace />;
  if (user.role === 'admin') return <Navigate to="/admin" replace />;

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg,#fff)', color:'var(--text,#0f172a)' }}
      className="bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans">

      <Navbar onCartOpen={() => setCartOpen(true)} />

      {/* Cart drawer — layout level so it works on any sub-page */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={getCart()}
        updateQuantity={updateQuantity}
        removeItem={removeItem}
      />

      <main style={{ paddingTop: 64 }} className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      <footer className="w-full bg-gray-50 dark:bg-gray-800 py-8 border-t border-gray-200 dark:border-gray-700 mt-auto">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div style={{ display:'flex',alignItems:'center',gap:8 }}>
            <span style={{ fontSize:'1.2rem' }}>📦</span>
            <span style={{ fontWeight:700,color:'#16a34a' }}>Inventra</span>
          </div>
          <p className="text-gray-400 text-sm">
            © {new Date().getFullYear()} Inventra · Intelligent Multi-Store Inventory Management
          </p>
          <div style={{ display:'flex',gap:16,fontSize:'.82rem',color:'#94a3b8' }}>
            <span style={{cursor:'pointer'}}>Privacy</span>
            <span style={{cursor:'pointer'}}>Terms</span>
            <span style={{cursor:'pointer'}}>Help</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default UserLayout;
