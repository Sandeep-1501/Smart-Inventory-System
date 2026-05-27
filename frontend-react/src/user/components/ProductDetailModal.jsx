import React, { useState } from 'react';
import { X, ShoppingCart, Heart, Star, Plus, Minus, Package } from 'lucide-react';
import { getProductEmoji, getProductBg } from '../../utils/imageHelper';

const ProductDetailModal = ({ product, onClose, onAddToCart, onWishlistToggle, isWishlisted }) => {
  const [qty, setQty] = useState(1);
  if (!product) return null;

  const price = product.retail_price || product.price || 0;
  const originalPrice = Math.round(price * 1.15);
  const emoji = getProductEmoji(product.name, product.category, product.store_type);
  const bg = getProductBg(product.category, product.store_type);
  const isOutOfStock = product.quantity <= 0;

  const handleAdd = () => {
    onAddToCart(product, qty);
    onClose();
  };

  return (
    <>
      <style>{`
        .pdm-overlay {
          position: fixed; inset: 0; z-index: 500;
          background: rgba(0,0,0,.5); backdrop-filter: blur(4px);
          display: flex; align-items: center; justify-content: center;
          padding: 16px;
          animation: pdm-in .2s ease;
        }
        @keyframes pdm-in {
          from { opacity:0; } to { opacity:1; }
        }

        .pdm-modal {
          background: #fff; border-radius: 24px;
          width: 100%; max-width: 640px;
          box-shadow: 0 24px 80px rgba(0,0,0,.18);
          overflow: hidden;
          animation: pdm-slide .25s cubic-bezier(.4,0,.2,1);
        }
        .dark .pdm-modal { background: #1e293b; }
        @keyframes pdm-slide {
          from { transform: scale(.94) translateY(20px); opacity:0; }
          to   { transform: scale(1) translateY(0);      opacity:1; }
        }

        .pdm-top {
          display: flex; gap: 0;
        }

        .pdm-img {
          width: 220px; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          font-size: 5.5rem; padding: 32px;
        }

        .pdm-info { flex: 1; padding: 28px 28px 28px 0; position: relative; }

        .pdm-close {
          position: absolute; top: 16px; right: 16px;
          width: 32px; height: 32px; border-radius: 50%;
          background: #f8fafc; border: none; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          color: #64748b; transition: all .18s;
        }
        .dark .pdm-close { background: #334155; color: #94a3b8; }
        .pdm-close:hover { background: #fee2e2; color: #ef4444; }

        .pdm-cat {
          font-size: .73rem; font-weight: 700; letter-spacing: .06em;
          text-transform: uppercase; color: #22c55e; margin-bottom: 6px;
        }

        .pdm-name {
          font-size: 1.4rem; font-weight: 800; color: #0f172a;
          line-height: 1.2; margin-bottom: 10px;
        }
        .dark .pdm-name { color: #f1f5f9; }

        .pdm-rating {
          display: flex; align-items: center; gap: 5px;
          font-size: .82rem; color: #64748b; margin-bottom: 14px;
        }
        .pdm-stars { display: flex; gap: 2px; }

        .pdm-price-row {
          display: flex; align-items: baseline; gap: 10px; margin-bottom: 10px;
        }
        .pdm-price { font-size: 1.8rem; font-weight: 800; color: #16a34a; }
        .pdm-original { font-size: .9rem; color: #94a3b8; text-decoration: line-through; }
        .pdm-save {
          font-size: .75rem; font-weight: 700; color: #fff;
          background: #22c55e; padding: 3px 10px; border-radius: 99px;
        }

        .pdm-stock-chip {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 4px 12px; border-radius: 99px; font-size: .8rem; font-weight: 600;
          margin-bottom: 18px;
        }
        .pdm-stock-chip.ok { background: #f0fdf4; color: #16a34a; }
        .pdm-stock-chip.low { background: #fff7ed; color: #ea580c; }
        .pdm-stock-chip.oos { background: #fef2f2; color: #dc2626; }

        .pdm-desc {
          font-size: .88rem; color: #64748b; line-height: 1.6;
          margin-bottom: 18px; padding: 12px; background: #f8fafc;
          border-radius: 12px;
        }
        .dark .pdm-desc { background: #0f172a; color: #94a3b8; }

        .pdm-bottom {
          padding: 16px 28px 24px;
          border-top: 1px solid #f1f5f9;
          display: flex; gap: 12px; align-items: center;
        }
        .dark .pdm-bottom { border-color: #334155; }

        .pdm-qty {
          display: flex; align-items: center;
          border: 2px solid #e2e8f0; border-radius: 12px; overflow: hidden;
        }
        .dark .pdm-qty { border-color: #334155; }

        .pdm-qty-btn {
          width: 38px; height: 42px; border: none; cursor: pointer;
          background: #f8fafc; color: #475569;
          display: flex; align-items: center; justify-content: center;
          transition: background .15s;
        }
        .dark .pdm-qty-btn { background: #0f172a; color: #94a3b8; }
        .pdm-qty-btn:hover { background: #f0fdf4; color: #16a34a; }
        .pdm-qty-btn:disabled { opacity:.4; cursor:not-allowed; }

        .pdm-qty-val {
          padding: 0 14px; font-weight: 800; font-size: .95rem;
          color: #0f172a; min-width: 36px; text-align: center;
          background: #fff; line-height: 42px;
        }
        .dark .pdm-qty-val { color: #f1f5f9; background: #1e293b; }

        .pdm-add-btn {
          flex: 1; height: 44px; border: none; border-radius: 12px;
          background: linear-gradient(135deg,#22c55e,#16a34a);
          color: #fff; font-weight: 800; font-size: .95rem; cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          box-shadow: 0 6px 18px rgba(34,197,94,.3); transition: all .22s;
        }
        .pdm-add-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 10px 24px rgba(34,197,94,.4); }
        .pdm-add-btn:disabled { background: #e2e8f0; color: #94a3b8; cursor:not-allowed; box-shadow:none; }
        .dark .pdm-add-btn:disabled { background: #334155; color: #64748b; }

        .pdm-wish-btn {
          width: 44px; height: 44px; border-radius: 12px; border: 2px solid #e2e8f0;
          background: #fff; cursor: pointer; color: #64748b;
          display: flex; align-items: center; justify-content: center;
          transition: all .18s;
        }
        .dark .pdm-wish-btn { background: #1e293b; border-color: #334155; }
        .pdm-wish-btn.active { background: #fef2f2; border-color: #fca5a5; color: #ef4444; }
        .pdm-wish-btn:hover { transform: scale(1.05); }

        @media (max-width:560px) {
          .pdm-top { flex-direction: column; }
          .pdm-img { width: 100%; height: 160px; padding: 20px; }
          .pdm-info { padding: 16px; }
          .pdm-bottom { flex-wrap: wrap; }
        }
      `}</style>

      <div className="pdm-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
        <div className="pdm-modal">
          <div className="pdm-top">
            {/* Image */}
            <div className="pdm-img" style={{ background: bg }}>
              {emoji}
            </div>

            {/* Info */}
            <div className="pdm-info">
              <button className="pdm-close" onClick={onClose}><X size={14} /></button>

              <p className="pdm-cat">{product.category || 'General'}</p>
              <h2 className="pdm-name">{product.name}</h2>

              <div className="pdm-rating">
                <div className="pdm-stars">
                  {[1,2,3,4,5].map(s => (
                    <Star key={s} size={13} fill={s <= 4 ? '#f59e0b' : 'none'} stroke="#f59e0b" />
                  ))}
                </div>
                <span>4.2</span>
                <span style={{color:'#cbd5e1'}}>·</span>
                <span>48 reviews</span>
              </div>

              <div className="pdm-price-row">
                <span className="pdm-price">₹{price}</span>
                <span className="pdm-original">₹{originalPrice}</span>
                <span className="pdm-save">Save 13%</span>
              </div>

              <span className={`pdm-stock-chip ${isOutOfStock ? 'oos' : product.quantity <= 5 ? 'low' : 'ok'}`}>
                {isOutOfStock
                  ? '❌ Out of Stock'
                  : product.quantity <= 5
                  ? `⚡ Only ${product.quantity} left`
                  : `✅ ${product.quantity} units available`}
              </span>

              <div className="pdm-desc">
                <strong>About this product</strong><br />
                Fresh {product.name} — sourced directly from trusted suppliers.
                Packed to maintain freshness and quality. Part of our {product.category || 'grocery'} range.
                Best before: check packaging.
              </div>
            </div>
          </div>

          {/* Bottom actions */}
          <div className="pdm-bottom">
            <div className="pdm-qty">
              <button className="pdm-qty-btn" onClick={() => setQty(q => Math.max(1, q-1))} disabled={qty<=1}>
                <Minus size={14} />
              </button>
              <span className="pdm-qty-val">{qty}</span>
              <button className="pdm-qty-btn" onClick={() => setQty(q => Math.min(product.quantity, q+1))} disabled={qty >= product.quantity || isOutOfStock}>
                <Plus size={14} />
              </button>
            </div>

            <button className="pdm-add-btn" onClick={handleAdd} disabled={isOutOfStock}>
              <ShoppingCart size={17} />
              {isOutOfStock ? 'Out of Stock' : `Add ${qty} to Cart`}
            </button>

            <button
              className={`pdm-wish-btn ${isWishlisted ? 'active' : ''}`}
              onClick={() => onWishlistToggle?.(product._id)}
            >
              <Heart size={18} fill={isWishlisted ? '#ef4444' : 'none'} stroke={isWishlisted ? '#ef4444' : 'currentColor'} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProductDetailModal;
