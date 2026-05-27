import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { productService } from '../../services/api';
import ProductCard from '../components/ProductCard';
import CartDrawer from '../components/CartDrawer';
import ProductDetailModal from '../components/ProductDetailModal';
import { Search, ShoppingCart, X, Bell, TrendingUp, Grid } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

/* ── Store & Category list ───────────────────────────────────────────── */
const STORES = [
  { key: 'grocery', label: 'Grocery', emoji: '🛒' },
  { key: 'pharmacy', label: 'Medicine', emoji: '💊' },
  { key: 'electronics', label: 'Electronics', emoji: '📱' },
];

const STORE_CATEGORIES = {
  grocery: [
    { key: 'all',        label: 'All',        emoji: '🛒' },
    { key: 'fruits',     label: 'Fruits',     emoji: '🍎' },
    { key: 'vegetables', label: 'Vegetables', emoji: '🥦' },
    { key: 'dairy',      label: 'Dairy',      emoji: '🥛' },
    { key: 'bakery',     label: 'Bakery',     emoji: '🍞' },
    { key: 'snacks',     label: 'Snacks',     emoji: '🍿' },
  ],
  pharmacy: [
    { key: 'all',           label: 'All',           emoji: '💊' },
    { key: 'tablets',       label: 'Tablets',       emoji: '💊' },
    { key: 'syrups',        label: 'Syrups',        emoji: '🧴' },
    { key: 'vitamins',      label: 'Vitamins',      emoji: '🌿' },
    { key: 'first_aid',     label: 'First Aid',     emoji: '🩹' },
    { key: 'personal_care', label: 'Personal Care', emoji: '🧼' },
  ],
  electronics: [
    { key: 'all',           label: 'All',           emoji: '📱' },
    { key: 'mobile',        label: 'Mobile',        emoji: '📱' },
    { key: 'laptop',        label: 'Laptop',        emoji: '💻' },
    { key: 'accessories',   label: 'Accessories',   emoji: '🎧' },
    { key: 'smart_devices', label: 'Smart Devices', emoji: '⌚' },
  ],
};

/* ── Offer banners ───────────────────────────────────────────── */
const BANNERS = [
  {
    id: 1,
    headline: '🎉 Get 10% OFF Today!',
    sub: 'Use code SMART10 on orders above ₹500',
    bg: 'linear-gradient(135deg,#16a34a 0%,#22c55e 60%,#4ade80 100%)',
    emoji: '🥑',
  },
  {
    id: 2,
    headline: '🚀 Free Delivery',
    sub: 'On all orders above ₹299 — limited time!',
    bg: 'linear-gradient(135deg,#0284c7 0%,#38bdf8 100%)',
    emoji: '🚚',
  },
  {
    id: 3,
    headline: '🌿 Fresh Arrivals',
    sub: 'New organic produce added every morning',
    bg: 'linear-gradient(135deg,#7c3aed 0%,#a78bfa 100%)',
    emoji: '🥬',
  },
];

const Home = () => {
  const [products, setProducts]           = useState([]);
  const [loading, setLoading]             = useState(true);
  const [storeType, setStoreType]         = useState('grocery');
  const [category, setCategory]           = useState('all');
  const [search, setSearch]               = useState('');
  const [cartItems, setCartItems]         = useState([]);
  const [cartOpen, setCartOpen]           = useState(false);
  const [wishlist, setWishlist]           = useState(() => {
    try { return JSON.parse(localStorage.getItem('wishlist') || '[]'); } catch { return []; }
  });
  const [detailProduct, setDetailProduct] = useState(null);
  const [bannerIdx, setBannerIdx]         = useState(0);
  const [notification, setNotification]   = useState(null);

  const location  = useLocation();
  const navigate  = useNavigate();

  /* ── Fetch products ─────────────────────────────────────────── */
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await productService.getAll();
        
        // Dynamic client-side normalization to double-guard against database data issues
        const normalized = (res.data || []).map(p => {
          const store = (p.store_type || 'grocery').toLowerCase().trim();
          let cat = (p.category || 'other').toLowerCase().trim();

          const validCats = {
            grocery: ['fruits', 'vegetables', 'dairy', 'bakery', 'snacks', 'other'],
            pharmacy: ['tablets', 'syrups', 'vitamins', 'first_aid', 'personal_care', 'other'],
            electronics: ['mobile', 'laptop', 'accessories', 'smart_devices', 'other']
          };

          if (!validCats[store]?.includes(cat)) {
            const name = (p.name || '').toLowerCase();
            if (store === 'pharmacy') {
              if (name.includes('syrup') || name.includes('liquid')) cat = 'syrups';
              else if (name.includes('vitamin') || name.includes('supplement')) cat = 'vitamins';
              else if (name.includes('aid') || name.includes('band') || name.includes('kit')) cat = 'first_aid';
              else if (name.includes('soap') || name.includes('cream') || name.includes('shampoo')) cat = 'personal_care';
              else cat = 'tablets';
            } else if (store === 'electronics') {
              if (name.includes('laptop') || name.includes('computer')) cat = 'laptop';
              else if (name.includes('watch') || name.includes('smart')) cat = 'smart_devices';
              else if (name.includes('headphone') || name.includes('ear') || name.includes('usb')) cat = 'accessories';
              else cat = 'mobile';
            } else {
              if (name.includes('veg') || name.includes('tomato') || name.includes('onion')) cat = 'vegetables';
              else if (name.includes('milk') || name.includes('cheese') || name.includes('butter')) cat = 'dairy';
              else if (name.includes('bread') || name.includes('cake') || name.includes('cookie')) cat = 'bakery';
              else if (name.includes('chip') || name.includes('popcorn') || name.includes('snack')) cat = 'snacks';
              else cat = 'fruits';
            }
          }

          return {
            ...p,
            store_type: store,
            category: cat
          };
        });

        setProducts(normalized);
      } catch {
        toast.error('Failed to load products');
      } finally {
        setLoading(false);
      }
    })();

    // One-time offer notification
    if (!sessionStorage.getItem('offerSeen')) {
      setTimeout(() => {
        showNotification('🎉 Use code SMART10 for 10% off today!', 'offer');
        sessionStorage.setItem('offerSeen', '1');
      }, 2000);
    }
  }, []);

  /* ── Sync cart from localStorage ───────────────────────────── */
  useEffect(() => {
    const sync = () => setCartItems(JSON.parse(localStorage.getItem('cart') || '[]'));
    sync();
    window.addEventListener('cartUpdated', sync);
    return () => window.removeEventListener('cartUpdated', sync);
  }, []);

  /* ── Auto-rotate banner ─────────────────────────────────────── */
  useEffect(() => {
    const t = setInterval(() => setBannerIdx(i => (i + 1) % BANNERS.length), 4000);
    return () => clearInterval(t);
  }, []);

  /* ── Search from URL ────────────────────────────────────────── */
  const urlSearch = new URLSearchParams(location.search).get('search') || '';
  useEffect(() => { setSearch(urlSearch); }, [urlSearch]);

  /* ── Cart helpers ───────────────────────────────────────────── */
  const saveCart = useCallback((items) => {
    localStorage.setItem('cart', JSON.stringify(items));
    setCartItems(items);
    window.dispatchEvent(new Event('cartUpdated'));
  }, []);

  const handleAddToCart = useCallback((product, qty = 1) => {
    const token = localStorage.getItem('sg_session');
    if (!token) {
      toast.info('Please login to add items to cart.');
      navigate('/login');
      return;
    }
    if (product.quantity <= 0) {
      toast.error(`${product.name} is out of stock!`);
      return;
    }
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const idx  = cart.findIndex(i => i._id === product._id);
    if (idx >= 0) {
      const newQty = cart[idx].cartQuantity + qty;
      if (newQty > product.quantity) {
        toast.warning('Not enough stock!');
        return;
      }
      cart[idx].cartQuantity = newQty;
    } else {
      cart.push({ ...product, cartQuantity: qty });
    }
    saveCart(cart);
    toast.success(`${product.name} added to cart!`);
    setCartOpen(true);
  }, [saveCart, navigate]);

  const updateQuantity = useCallback((idx, delta) => {
    const cart = [...cartItems];
    const newQty = cart[idx].cartQuantity + delta;
    if (newQty < 1) return;
    if (newQty > cart[idx].quantity) {
      toast.warning('Max stock reached!');
      return;
    }
    cart[idx].cartQuantity = newQty;
    saveCart(cart);
  }, [cartItems, saveCart]);

  const removeItem = useCallback((idx) => {
    const cart = [...cartItems];
    cart.splice(idx, 1);
    saveCart(cart);
  }, [cartItems, saveCart]);

  /* ── Wishlist ───────────────────────────────────────────────── */
  const toggleWishlist = useCallback((id) => {
    setWishlist(prev => {
      const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
      localStorage.setItem('wishlist', JSON.stringify(next));
      const msg = next.includes(id) ? '❤️ Added to wishlist' : '💔 Removed from wishlist';
      showNotification(msg, next.includes(id) ? 'wish' : 'info');
      return next;
    });
  }, []);

  /* ── Notification helper ────────────────────────────────────── */
  const showNotification = (msg, type = 'info') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3500);
  };

  /* ── Cart count ─────────────────────────────────────────────── */
  const cartCount = cartItems.reduce((a, i) => a + i.cartQuantity, 0);

  /* ── Filter + search ────────────────────────────────────────── */
  const filtered = products.filter(p => {
    const pStore = (p.store_type || 'grocery').toLowerCase().trim();
    if (pStore !== storeType) return false;

    // Normalize both sides to lowercase for reliable matching
    const pCat   = (p.category || '').toLowerCase().trim();
    const selCat = category.toLowerCase().trim();
    const matchCat = selCat === 'all' || pCat === selCat;
    const matchQ   = !search
      || (p.name || '').toLowerCase().includes(search.toLowerCase())
      || pCat.includes(search.toLowerCase());
    return matchCat && matchQ;
  });

  /* ── Trending = highest stock ───────────────────────────────── */
  const trending = [...products]
    .filter(p => p.quantity > 0 && (p.store_type || 'grocery').toLowerCase().trim() === storeType)
    .sort((a, b) => (b.retail_price || b.price || 0) - (a.retail_price || a.price || 0))
    .slice(0, 6);

  const banner = BANNERS[bannerIdx];

  return (
    <>
      <style>{`
        /* ── Offer Banner ── */
        .ob-wrap {
          border-radius: 20px; padding: 28px 32px;
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 28px; position: relative; overflow: hidden;
          transition: background .5s ease;
        }
        .ob-text h2 { font-size: 1.4rem; font-weight: 800; color:#fff; margin-bottom:4px; }
        .ob-text p  { font-size: .9rem; color: rgba(255,255,255,.85); }
        .ob-emoji   { font-size: 4rem; line-height:1; flex-shrink:0; filter: drop-shadow(0 4px 8px rgba(0,0,0,.2)); }
        .ob-dots    { display:flex; gap:6px; margin-top:14px; }
        .ob-dot {
          width:6px; height:6px; border-radius:99px;
          background:rgba(255,255,255,.4); transition:all .3s;
        }
        .ob-dot.active { width:18px; background:#fff; }

        /* ── Category pills ── */
        .cat-strip {
          display: flex; gap: 10px; overflow-x: auto;
          padding-bottom: 8px; margin-bottom: 24px;
          scrollbar-width: none;
        }
        .cat-strip::-webkit-scrollbar { display:none; }
        .cat-pill {
          display: flex; align-items: center; gap: 6px;
          padding: 8px 16px; border-radius: 50px; font-size: .83rem;
          font-weight: 600; white-space: nowrap; cursor: pointer;
          border: 2px solid #e2e8f0; background: #fff;
          color: #475569; transition: all .18s; flex-shrink: 0;
        }
        .dark .cat-pill { background:#1e293b; border-color:#334155; color:#94a3b8; }
        .cat-pill:hover { border-color:#22c55e; color:#16a34a; }
        .cat-pill.active {
          background: #16a34a; border-color:#16a34a;
          color: #fff; box-shadow: 0 4px 12px rgba(22,163,74,.3);
        }

        /* ── Section heading ── */
        .sh { display:flex; align-items:center; gap:10px; margin-bottom:18px; }
        .sh-icon { width:34px;height:34px;border-radius:10px;background:#f0fdf4;display:flex;align-items:center;justify-content:center; }
        .sh h2 { font-size:1.15rem;font-weight:800;color:#0f172a; }
        .dark .sh h2 { color:#f1f5f9; }
        .sh-count { font-size:.78rem;color:#94a3b8;margin-left:auto; }

        /* ── Empty state ── */
        .empty-box {
          text-align:center; padding:60px 24px; border-radius:20px;
          background:#f8fafc; border:2px dashed #e2e8f0;
        }
        .dark .empty-box { background:#1e293b; border-color:#334155; }
        .empty-box .empty-emoji { font-size:3.5rem; margin-bottom:12px; }
        .empty-box h3 { font-size:1.1rem;font-weight:700;color:#475569;margin-bottom:6px; }
        .dark .empty-box h3 { color:#94a3b8; }
        .empty-box p { font-size:.88rem;color:#94a3b8; }

        /* ── Skeleton loader ── */
        .skel-grid { display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:20px; }
        .skel-card {
          border-radius:18px; overflow:hidden;
          background: linear-gradient(90deg,#f1f5f9 25%,#e2e8f0 50%,#f1f5f9 75%);
          background-size:200% 100%;
          animation:skel-shine 1.4s infinite;
          height:300px;
        }
        .dark .skel-card { background: linear-gradient(90deg,#1e293b 25%,#334155 50%,#1e293b 75%); background-size:200% 100%; }
        @keyframes skel-shine {
          0%   { background-position:200% 0; }
          100% { background-position:-200% 0; }
        }

        /* ── Floating cart btn ── */
        .float-cart {
          position: fixed; bottom:28px; right:28px; z-index:200;
          width:58px; height:58px; border-radius:50%;
          background:linear-gradient(135deg,#22c55e,#16a34a);
          border:none; cursor:pointer; color:#fff;
          display:flex;align-items:center;justify-content:center;
          box-shadow: 0 8px 24px rgba(34,197,94,.45);
          transition:transform .2s,box-shadow .2s;
        }
        .float-cart:hover { transform:scale(1.08) translateY(-2px); box-shadow:0 12px 32px rgba(34,197,94,.55); }
        .float-cart-badge {
          position:absolute;top:-4px;right:-4px;
          width:22px;height:22px;border-radius:50%;
          background:#ef4444;color:#fff;font-size:.7rem;font-weight:700;
          display:flex;align-items:center;justify-content:center;
          border:2px solid #fff; animation: badge-pop .2s ease;
        }
        @keyframes badge-pop { from{transform:scale(.5)} to{transform:scale(1)} }

        /* ── In-app notification ── */
        .notif {
          position:fixed;top:80px;right:20px;z-index:600;
          padding:14px 18px;border-radius:14px;
          background:#fff;border:1px solid #e2e8f0;
          box-shadow:0 8px 30px rgba(0,0,0,.12);
          display:flex;align-items:center;gap:10px;
          font-size:.88rem;font-weight:600;color:#0f172a;
          max-width:300px;
          animation:notif-in .3s cubic-bezier(.4,0,.2,1);
        }
        .dark .notif { background:#1e293b;border-color:#334155;color:#f1f5f9; }
        @keyframes notif-in {
          from { opacity:0;transform:translateX(60px); }
          to   { opacity:1;transform:translateX(0); }
        }
        .notif-bar { width:3px;height:36px;border-radius:99px;flex-shrink:0; }

        /* ── Search bar ── */
        .home-search {
          display:flex;align-items:center;gap:0;
          background:#fff;border:2px solid #e2e8f0;
          border-radius:14px;overflow:hidden;
          margin-bottom:22px;transition:border-color .18s;
          box-shadow:0 2px 8px rgba(0,0,0,.04);
        }
        .dark .home-search { background:#1e293b;border-color:#334155; }
        .home-search:focus-within { border-color:#22c55e;box-shadow:0 0 0 3px rgba(34,197,94,.12); }
        .home-search input {
          flex:1;padding:13px 16px;border:none;outline:none;
          font-size:.93rem;color:#0f172a;background:transparent;
        }
        .dark .home-search input { color:#f1f5f9; }
        .home-search input::placeholder { color:#94a3b8; }
        .home-search-btn {
          padding:0 18px;background:#16a34a;border:none;
          color:#fff;cursor:pointer;height:100%;
          display:flex;align-items:center;gap:6px;
          font-weight:600;font-size:.88rem;transition:background .18s;
        }
        .home-search-btn:hover { background:#15803d; }
        .clear-search {
          padding:0 12px;background:transparent;border:none;
          color:#94a3b8;cursor:pointer;font-size:.85rem;
          display:flex;align-items:center;
        }
        .clear-search:hover { color:#ef4444; }
      `}</style>

      {/* ── In-app notification ─────────────────────────────────── */}
      {notification && (
        <div className="notif">
          <div className="notif-bar" style={{
            background: notification.type === 'offer' ? '#22c55e'
              : notification.type === 'wish' ? '#ef4444' : '#3b82f6'
          }} />
          {notification.msg}
        </div>
      )}

      {/* ── Floating cart button ─────────────────────────────────── */}
      <button className="float-cart" onClick={() => setCartOpen(true)} title="Open Cart">
        <ShoppingCart size={22} />
        {cartCount > 0 && (
          <span className="float-cart-badge">{cartCount}</span>
        )}
      </button>

      {/* ── Cart drawer ─────────────────────────────────────────── */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={cartItems}
        updateQuantity={updateQuantity}
        removeItem={removeItem}
      />

      {/* ── Product detail modal ─────────────────────────────────── */}
      {detailProduct && (
        <ProductDetailModal
          product={detailProduct}
          onClose={() => setDetailProduct(null)}
          onAddToCart={handleAddToCart}
          onWishlistToggle={toggleWishlist}
          isWishlisted={wishlist.includes(detailProduct._id)}
        />
      )}

      {/* ══ PAGE CONTENT ══ */}
      <div style={{ paddingBottom: 80 }}>

        {/* ── Offer banner ───────────────────────────────────────── */}
        <div className="ob-wrap" style={{ background: banner.bg }}>
          <div className="ob-text">
            <h2>{banner.headline}</h2>
            <p>{banner.sub}</p>
            <div className="ob-dots">
              {BANNERS.map((_, i) => (
                <button
                  key={i}
                  className={`ob-dot ${i === bannerIdx ? 'active' : ''}`}
                  onClick={() => setBannerIdx(i)}
                  style={{ border: 'none', cursor: 'pointer', padding: 0 }}
                />
              ))}
            </div>
          </div>
          <div className="ob-emoji">{banner.emoji}</div>
        </div>

        {/* ── Search bar ─────────────────────────────────────────── */}
        <div className="home-search">
          <input
            type="text"
            placeholder="Search for fruits, vegetables, dairy..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && navigate(`/?search=${search}`)}
          />
          {search && (
            <button className="clear-search" onClick={() => { setSearch(''); navigate('/'); }}>
              <X size={14} />
            </button>
          )}
          <button className="home-search-btn" onClick={() => search && navigate(`/?search=${search}`)}>
            <Search size={15} /> Search
          </button>
        </div>

        {/* ── Store switching tabs ───────────────────────────────────── */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', overflowX: 'auto', paddingBottom: '8px', scrollbarWidth: 'none' }}>
          {STORES.map(s => (
            <button
              key={s.key}
              onClick={() => {
                setStoreType(s.key);
                setCategory('all');
              }}
              style={{
                display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px',
                borderRadius: '30px', fontWeight: 'bold', fontSize: '0.95rem',
                border: 'none', cursor: 'pointer', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                whiteSpace: 'nowrap',
                background: storeType === s.key ? '#16a34a' : '#fff',
                color: storeType === s.key ? '#fff' : '#475569',
                boxShadow: storeType === s.key ? '0 8px 16px rgba(22,163,74,0.25)' : '0 2px 8px rgba(0,0,0,0.05)',
              }}
            >
              <span style={{ fontSize: '1.2rem' }}>{s.emoji}</span> {s.label}
            </button>
          ))}
        </div>

        {/* ── Category filters ───────────────────────────────────── */}
        <div className="cat-strip">
          {STORE_CATEGORIES[storeType].map(c => (
            <button
              key={c.key}
              className={`cat-pill ${category === c.key ? 'active' : ''}`}
              onClick={() => setCategory(c.key)}
            >
              {c.emoji} {c.label}
            </button>
          ))}
        </div>

        {/* ── Trending section ─────────────────────────────────────── */}
        {!search && category === 'all' && trending.length > 0 && (
          <div style={{ marginBottom: 40 }}>
            <div className="sh">
              <div className="sh-icon"><TrendingUp size={17} color="#22c55e" /></div>
              <h2>Trending Now</h2>
              <span className="sh-count">{trending.length} items</span>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(210px,1fr))', gap:18 }}>
              {trending.map(p => (
                <ProductCard
                  key={p._id}
                  product={p}
                  onAddToCart={handleAddToCart}
                  onWishlistToggle={toggleWishlist}
                  wishlist={wishlist}
                  onViewDetail={setDetailProduct}
                />
              ))}
            </div>
          </div>
        )}

        {/* ── All / filtered products ──────────────────────────────── */}
        <div>
          <div className="sh">
            <div className="sh-icon"><Grid size={17} color="#22c55e" /></div>
            <h2>
              {search
                ? `Results for "${search}"`
                : category === 'all'
                ? 'All Products'
                : STORE_CATEGORIES[storeType].find(c => c.key === category)?.label || 'Products'}
            </h2>
            <span className="sh-count">{filtered.length} items</span>
          </div>

          {loading ? (
            <div className="skel-grid">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="skel-card" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-box">
              <div className="empty-emoji">🔍</div>
              <h3>No products found</h3>
              <p>Try a different search or category filter</p>
            </div>
          ) : (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(210px,1fr))', gap:18 }}>
              {filtered.map(p => (
                <ProductCard
                  key={p._id}
                  product={p}
                  onAddToCart={handleAddToCart}
                  onWishlistToggle={toggleWishlist}
                  wishlist={wishlist}
                  onViewDetail={setDetailProduct}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Home;
