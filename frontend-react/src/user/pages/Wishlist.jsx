import React, { useState, useEffect } from 'react';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { productService } from '../../services/api';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const EMOJI_MAP = {
  fruits:'🍎',vegetables:'🥦',dairy:'🥛',bakery:'🍞',meat:'🥩',
  seafood:'🐟',beverages:'🧃',snacks:'🍿',frozen:'❄️',grains:'🌾',
  spices:'🌶️',oils:'🫙',sweets:'🍬',personal:'🧴',cleaning:'🧹',
};
const BG_MAP = {
  fruits:'#fff7ed',vegetables:'#f0fdf4',dairy:'#eff6ff',bakery:'#fefce8',
  meat:'#fef2f2',seafood:'#ecfeff',beverages:'#f5f3ff',snacks:'#fdf4ff',
};

const Wishlist = () => {
  const [products, setProducts] = useState([]);
  const [wishIds, setWishIds]   = useState(() => {
    try { return JSON.parse(localStorage.getItem('wishlist') || '[]'); } catch { return []; }
  });
  const [loading, setLoading]   = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    productService.getAll()
      .then(r => setProducts(r.data))
      .catch(() => toast.error('Failed to load products'))
      .finally(() => setLoading(false));
  }, []);

  const wishlisted = products.filter(p => wishIds.includes(p._id));

  const removeFromWishlist = (id) => {
    const next = wishIds.filter(x => x !== id);
    setWishIds(next);
    localStorage.setItem('wishlist', JSON.stringify(next));
    toast.info('Removed from wishlist');
  };

  const addToCart = (product) => {
    if (product.quantity <= 0) { toast.error('Out of stock!'); return; }
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const idx  = cart.findIndex(i => i._id === product._id);
    if (idx >= 0) cart[idx].cartQuantity += 1;
    else cart.push({ ...product, cartQuantity: 1 });
    localStorage.setItem('cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('cartUpdated'));
    toast.success(`${product.name} added to cart!`);
  };

  if (loading) return (
    <div style={{ display:'flex',justifyContent:'center',padding:'60px' }}>
      <div style={{ width:40,height:40,borderRadius:'50%',border:'4px solid #22c55e',
        borderTopColor:'transparent',animation:'spin 1s linear infinite' }} />
    </div>
  );

  return (
    <>
      <style>{`
        .wl-header { display:flex;align-items:center;gap:12px;margin-bottom:28px; }
        .wl-header h1 { font-size:1.8rem;font-weight:800;color:#0f172a; }
        .dark .wl-header h1 { color:#f1f5f9; }
        .wl-count { background:#fef2f2;color:#ef4444;padding:3px 12px;border-radius:99px;font-size:.8rem;font-weight:700; }

        .wl-empty { text-align:center;padding:70px 24px;border-radius:20px;
          background:#f8fafc;border:2px dashed #e2e8f0; }
        .dark .wl-empty { background:#1e293b;border-color:#334155; }
        .wl-empty .wl-empty-icon { font-size:3.5rem;margin-bottom:14px; }
        .wl-empty h3 { font-size:1.1rem;font-weight:700;color:#475569;margin-bottom:6px; }
        .dark .wl-empty h3 { color:#94a3b8; }
        .wl-empty p { font-size:.88rem;color:#94a3b8;margin-bottom:20px; }
        .wl-shop-btn { padding:12px 28px;border-radius:50px;border:none;
          background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;
          font-weight:700;cursor:pointer;box-shadow:0 4px 12px rgba(34,197,94,.3); }

        .wl-grid { display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:20px; }

        .wl-card { background:#fff;border:1px solid #f1f5f9;border-radius:18px;
          overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.05);
          transition:transform .22s,box-shadow .22s; }
        .dark .wl-card { background:#1e293b;border-color:#334155; }
        .wl-card:hover { transform:translateY(-4px);box-shadow:0 12px 28px rgba(0,0,0,.1); }

        .wl-img { height:140px;display:flex;align-items:center;justify-content:center;font-size:4rem; }
        .wl-body { padding:16px; }
        .wl-cat { font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:#22c55e;margin-bottom:4px; }
        .wl-name { font-size:.97rem;font-weight:700;color:#0f172a;margin-bottom:8px; }
        .dark .wl-name { color:#f1f5f9; }
        .wl-price { font-size:1.2rem;font-weight:800;color:#16a34a;margin-bottom:14px; }

        .wl-actions { display:flex;gap:10px; }
        .wl-add-btn { flex:1;padding:10px;border:none;border-radius:12px;
          background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;
          font-weight:700;cursor:pointer;display:flex;align-items:center;
          justify-content:center;gap:6px;font-size:.88rem;
          transition:all .2s; }
        .wl-add-btn:hover { transform:translateY(-1px);box-shadow:0 4px 12px rgba(34,197,94,.35); }
        .wl-add-btn:disabled { background:#e2e8f0;color:#94a3b8;cursor:not-allowed; }
        .dark .wl-add-btn:disabled { background:#334155;color:#64748b; }

        .wl-del-btn { width:40px;height:40px;border:1.5px solid #fee2e2;
          border-radius:12px;background:#fef2f2;color:#ef4444;
          cursor:pointer;display:flex;align-items:center;justify-content:center;
          transition:all .18s; }
        .wl-del-btn:hover { background:#fee2e2; }

        @keyframes spin { to { transform:rotate(360deg); } }
      `}</style>

      <div className="wl-header">
        <Heart size={26} color="#ef4444" fill="#ef4444" />
        <h1>My Wishlist</h1>
        {wishlisted.length > 0 && (
          <span className="wl-count">{wishlisted.length} items</span>
        )}
      </div>

      {wishlisted.length === 0 ? (
        <div className="wl-empty">
          <div className="wl-empty-icon">💝</div>
          <h3>Your wishlist is empty</h3>
          <p>Save items you love by tapping the heart icon on any product</p>
          <button className="wl-shop-btn" onClick={() => navigate('/')}>
            Browse Products
          </button>
        </div>
      ) : (
        <div className="wl-grid">
          {wishlisted.map(p => {
            const catKey = (p.category || '').toLowerCase().trim();
            const emoji  = EMOJI_MAP[catKey] || '🛒';
            const bg     = BG_MAP[catKey] || '#f8fafc';
            const price  = p.retail_price || p.price || 0;
            return (
              <div key={p._id} className="wl-card">
                <div className="wl-img" style={{ background: bg }}>{emoji}</div>
                <div className="wl-body">
                  <p className="wl-cat">{p.category || 'General'}</p>
                  <p className="wl-name">{p.name}</p>
                  <p className="wl-price">₹{price}</p>
                  <div className="wl-actions">
                    <button
                      className="wl-add-btn"
                      onClick={() => addToCart(p)}
                      disabled={p.quantity <= 0}
                    >
                      <ShoppingCart size={15} />
                      {p.quantity <= 0 ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                    <button className="wl-del-btn" onClick={() => removeFromWishlist(p._id)}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
};

export default Wishlist;
