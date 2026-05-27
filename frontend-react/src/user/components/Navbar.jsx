import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Package, Search, User, Moon, Sun, LogOut, Heart, Bell, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const Navbar = ({ onCartOpen }) => {
  const { user, logout }          = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const navigate                  = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [cartCount,  setCartCount]  = useState(0);
  const [wishCount,  setWishCount]  = useState(0);
  const [showSearch, setShowSearch] = useState(false);

  /* ── Sync counts ─────────────────────────────────────────── */
  const syncCounts = () => {
    const cart = JSON.parse(localStorage.getItem('cart')     || '[]');
    const wish = JSON.parse(localStorage.getItem('wishlist') || '[]');
    setCartCount(cart.reduce((a, i) => a + i.cartQuantity, 0));
    setWishCount(wish.length);
  };

  useEffect(() => {
    syncCounts();
    window.addEventListener('cartUpdated', syncCounts);
    window.addEventListener('storage',     syncCounts);
    return () => {
      window.removeEventListener('cartUpdated', syncCounts);
      window.removeEventListener('storage',     syncCounts);
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/?search=${encodeURIComponent(searchTerm)}`);
      setShowSearch(false);
    }
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) logout();
  };

  return (
    <>
      <style>{`
        /* ═══════════════════════════════════════════════════════════ */
        /* USER NAVBAR - Modern Ecommerce Style (Blinkit/Zepto) */
        /* ═══════════════════════════════════════════════════════════ */
        .unav {
          position: fixed; top: 0; left: 0; right: 0; z-index: 300;
          height: 72px;
          background: rgba(255,255,255,.95);
          backdrop-filter: blur(16px);
          border-bottom: 1px solid #e5e7eb;
          box-shadow: 0 4px 12px rgba(0,0,0,.08);
          display: flex; align-items: center;
          padding: 0 24px; gap: 18px;
          font-family: 'Inter', sans-serif;
        }
        .dark .unav {
          background: rgba(31,41,55,.95);
          border-bottom-color: #374151;
        }

        /* Logo */
        .unav-logo {
          display: flex; align-items: center; gap: 10px;
          font-weight: 900; font-size: 1.2rem; color: #22c55e;
          text-decoration: none; flex-shrink: 0; transition: transform .2s;
        }
        .unav-logo:hover { transform: scale(1.02); }
        .dark .unav-logo { color: #22c55e; }
        
        .unav-logo-icon {
          width: 40px; height: 40px; border-radius: 12px;
          background: linear-gradient(135deg,#22c55e,#16a34a);
          display: flex; align-items: center; justify-content: center;
          font-size: 1.2rem;
          box-shadow: 0 4px 12px rgba(34,197,94,.25);
          flex-shrink: 0;
        }

        /* Search */
        .unav-search {
          flex: 1; max-width: 580px; display: flex;
          background: #f3f4f6; border: 1.5px solid #e5e7eb;
          border-radius: 14px; overflow: hidden;
          transition: all .2s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .dark .unav-search { background: #1f2937; border-color: #374151; }
        .unav-search:focus-within {
          border-color: #22c55e;
          box-shadow: 0 0 0 4px rgba(34,197,94,.12), 0 4px 12px rgba(0,0,0,.08);
          transform: translateY(-1px);
        }
        
        .unav-search input {
          flex: 1; border: none; outline: none; padding: 11px 16px;
          font-size: .95rem; background: transparent;
          color: #111827; font-weight: 500;
        }
        .dark .unav-search input { color: #f9fafb; }
        .unav-search input::placeholder { color: #9ca3af; font-weight: 400; }
        .dark .unav-search input::placeholder { color: #6b7280; }
        
        .unav-search-btn {
          padding: 0 16px; border: none; background: #22c55e;
          color: #fff; cursor: pointer; display: flex;
          align-items: center; gap: 6px; font-size: .85rem;
          font-weight: 700; transition: all .18s;
          flex-shrink: 0;
        }
        .unav-search-btn:hover { 
          background: #16a34a;
          box-shadow: 0 4px 12px rgba(34,197,94,.3);
        }
        .unav-search-btn:active { transform: scale(0.98); }

        /* Actions */
        .unav-actions {
          display: flex; align-items: center; gap: 8px;
          margin-left: auto;
        }

        .unav-btn {
          position: relative; width: 44px; height: 44px;
          border-radius: 12px; border: none; cursor: pointer;
          background: transparent;
          display: flex; align-items: center; justify-content: center;
          color: #6b7280; transition: all .18s;
          font-weight: 500;
        }
        .dark .unav-btn { color: #9ca3af; }
        .unav-btn:hover { 
          background: #f3f4f6;
          color: #22c55e;
          transform: translateY(-1px);
        }
        .dark .unav-btn:hover { background: #374151; color: #22c55e; }
        .unav-btn:active { transform: scale(0.96); }

        /* Badge */
        .unav-badge {
          position: absolute; top: -4px; right: -4px;
          width: 20px; height: 20px; border-radius: 50%;
          font-size: .65rem; font-weight: 800; color: #fff;
          display: flex; align-items: center; justify-content: center;
          border: 2.5px solid #fff;
          box-shadow: 0 2px 8px rgba(0,0,0,.15);
        }
        .dark .unav-badge { border-color: #1f2937; }
        .unav-badge.green { background: #22c55e; }
        .unav-badge.red   { background: #ef4444; }

        /* Divider */
        .unav-divider { width: 1px; height: 28px; background: #e5e7eb; margin: 0 4px; }
        .dark .unav-divider { background: #374151; }

        /* User section */
        .unav-user {
          display: flex; align-items: center; gap: 12px;
          padding: 8px 12px; border-radius: 12px;
          cursor: default; transition: background .18s;
        }
        .unav-user:hover { background: #f3f4f6; }
        .dark .unav-user:hover { background: #374151; }
        
        .unav-avatar {
          width: 36px; height: 36px; border-radius: 12px;
          background: linear-gradient(135deg,#22c55e,#16a34a);
          display: flex; align-items: center; justify-content: center;
          font-size: .95rem; color: #fff; font-weight: 800; 
          flex-shrink: 0; box-shadow: 0 2px 8px rgba(34,197,94,.2);
        }
        
        .unav-email {
          font-size: .8rem; color: #6b7280; max-width: 120px;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
          font-weight: 500;
        }
        .dark .unav-email { color: #9ca3af; }

        /* Logout button */
        .unav-logout {
          display: flex; align-items: center; gap: 6px;
          padding: 8px 14px; border-radius: 10px; border: none;
          background: transparent; color: #ef4444;
          font-size: .85rem; font-weight: 700; cursor: pointer;
          transition: all .18s;
        }
        .unav-logout:hover { 
          background: #fee2e2;
          color: #dc2626;
          transform: translateY(-1px);
        }
        .dark .unav-logout:hover { background: #7f1d1d; }
        .unav-logout:active { transform: scale(0.96); }

        /* Mobile search overlay */
        .unav-mobile-search {
          position: fixed; top: 0; left: 0; right: 0; z-index: 400;
          padding: 14px 18px;
          background: #fff; border-bottom: 1.5px solid #e5e7eb;
          box-shadow: 0 8px 24px rgba(0,0,0,.12);
          display: flex; gap: 12px; align-items: center;
          animation: mob-search-in .25s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .dark .unav-mobile-search { background: #1f2937; border-color: #374151; }
        
        @keyframes mob-search-in {
          from { opacity:0; transform:translateY(-24px); }
          to   { opacity:1; transform:translateY(0); }
        }
        
        .unav-mobile-search input {
          flex:1; border:none; outline:none; padding:11px 14px;
          background:#f3f4f6; border-radius:12px; font-size:.95rem; color:#111827;
          font-weight: 500;
        }
        .dark .unav-mobile-search input { background:#374151; color:#f9fafb; }
        .unav-mobile-search input::placeholder { color:#9ca3af; }
        .dark .unav-mobile-search input::placeholder { color:#6b7280; }

        @media (max-width: 768px) {
          .unav {
            height: 68px;
            padding: 0 18px;
            gap: 12px;
          }
          .unav-search { display: none; }
          .unav-email  { display: none; }
          .unav-logo { font-size: 1rem; }
        }
      `}</style>

      {/* Mobile search overlay */}
      {showSearch && (
        <div className="unav-mobile-search">
          <form onSubmit={handleSearch} style={{ flex:1,display:'flex',gap:8 }}>
            <input
              autoFocus
              type="text"
              placeholder="Search groceries..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
            <button type="submit" style={{ padding:'8px 14px',borderRadius:10,border:'none',
              background:'#16a34a',color:'#fff',fontWeight:700,cursor:'pointer' }}>
              Go
            </button>
          </form>
          <button onClick={() => setShowSearch(false)} style={{ border:'none',background:'none',cursor:'pointer',color:'#64748b' }}>
            <X size={20} />
          </button>
        </div>
      )}

      <nav className="unav">
        {/* Logo */}
        <Link to="/" className="unav-logo">
          <span className="unav-logo-icon">📦</span>
          <span className="hidden sm:block">Inventra</span>
        </Link>

        {/* Desktop search */}
        <form className="unav-search hidden md:flex" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search for fruits, vegetables, dairy..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
          <button type="submit" className="unav-search-btn">
            <Search size={14} /> Search
          </button>
        </form>

        {/* Actions */}
        <div className="unav-actions">

          {/* Mobile search toggle */}
          <button className="unav-btn md:hidden" onClick={() => setShowSearch(true)}>
            <Search size={18} />
          </button>

          {/* Dark mode */}
          <button className="unav-btn" onClick={toggleTheme} title="Toggle theme">
            {darkMode ? <Sun size={18} color="#f59e0b" /> : <Moon size={18} />}
          </button>

          {/* Wishlist */}
          <Link to="/wishlist" className="unav-btn" title="Wishlist">
            <Heart size={18} />
            {wishCount > 0 && (
              <span className="unav-badge red">{wishCount}</span>
            )}
          </Link>

          {/* Cart */}
          <button
            className="unav-btn"
            onClick={onCartOpen}
            title="Cart"
            id="navbar-cart-btn"
          >
            <ShoppingCart size={18} />
            {cartCount > 0 && (
              <span className="unav-badge green">{cartCount}</span>
            )}
          </button>

          {/* Orders */}
          <Link to="/orders" className="unav-btn" title="Orders">
            <Package size={18} />
          </Link>

          <div className="unav-divider" />

          {/* User */}
          <div className="unav-user">
            <div className="unav-avatar">
              {(user?.email?.[0] || 'U').toUpperCase()}
            </div>
            <span className="unav-email">{user?.email}</span>
          </div>

          {/* Logout */}
          <button className="unav-logout" onClick={handleLogout} id="navbar-logout-btn">
            <LogOut size={14} />
            <span className="hidden sm:block">Logout</span>
          </button>
        </div>
      </nav>
    </>
  );
};

export default Navbar;
