import React, { useState } from 'react';
import { Plus, Minus, Heart, Eye, ShoppingCart, Star } from 'lucide-react';
import { getProductEmoji, getProductBg } from '../../utils/imageHelper';

/* ── Random rating ─────────────────────────────────────────── */
const fakeRating = (id) => {
  const seed = id ? [...String(id)].reduce((a, c) => a + c.charCodeAt(0), 0) : 42;
  return (3.5 + ((seed % 15) / 10)).toFixed(1);
};

const ProductCard = ({ product, onAddToCart, onWishlistToggle, wishlist = [], onViewDetail }) => {
  const [qty, setQty] = useState(1);
  const isOutOfStock = product.quantity <= 0;
  const isWishlisted = wishlist.includes(product._id);
  const price = product.retail_price || product.price || 0;
  const originalPrice = price > 0 ? Math.round(price * 1.15) : 0;
  const rating = fakeRating(product._id);
  const bg = getProductBg(product.category, product.store_type);
  const emoji = getProductEmoji(product.name, product.category, product.store_type);

  const handleAdd = () => {
    onAddToCart(product, qty);
    setQty(1);
  };

  return (
    <>
      <style>{`
        /* ═══════════════════════════════════════════════════════════ */
        /* PRODUCT CARD - Modern Ecommerce (Premium Blinkit Style) */
        /* ═══════════════════════════════════════════════════════════ */
        .pc-card {
          background: #ffffff;
          border: 1.5px solid #e5e7eb;
          border-radius: 16px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          box-shadow: 0 2px 8px rgba(0,0,0,.06);
          transition: all .25s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
        }
        .pc-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 16px 32px rgba(0,0,0,.12);
          border-color: #22c55e;
        }
        .dark .pc-card {
          background: #1f2937;
          border-color: #374151;
        }
        .dark .pc-card:hover { border-color: #22c55e; }

        .pc-img-wrap {
          position: relative;
          padding: 24px 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 160px;
          border-bottom: 1.5px solid #e5e7eb;
          border-radius: 16px 16px 0 0;
        }
        .dark .pc-img-wrap { border-color: #374151; }

        .pc-emoji {
          font-size: 4.5rem;
          line-height: 1;
          filter: drop-shadow(0 4px 12px rgba(0,0,0,.1));
          transition: transform .3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .pc-card:hover .pc-emoji { 
          transform: scale(1.12) rotate(-5deg);
          filter: drop-shadow(0 8px 16px rgba(0,0,0,.15));
        }

        /* Badges */
        .pc-badge-oos {
          position: absolute; top: 12px; left: 12px;
          background: #ef4444; color: #fff;
          font-size: .7rem; font-weight: 800;
          padding: 4px 12px; border-radius: 20px;
          letter-spacing: .05em;
          box-shadow: 0 2px 8px rgba(239,68,68,.3);
        }
        .pc-badge-off {
          position: absolute; top: 12px; left: 12px;
          background: linear-gradient(135deg, #22c55e, #16a34a);
          color: #fff;
          font-size: .7rem; font-weight: 800;
          padding: 4px 12px; border-radius: 20px;
          letter-spacing: .05em;
          box-shadow: 0 2px 8px rgba(34,197,94,.3);
        }

        /* Actions */
        .pc-actions {
          position: absolute; top: 12px; right: 12px;
          display: flex; flex-direction: column; gap: 8px;
          opacity: 0; 
          transform: translateY(-8px);
          transition: all .25s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .pc-card:hover .pc-actions { 
          opacity: 1;
          transform: translateY(0);
        }

        .pc-action-btn {
          width: 36px; height: 36px; border-radius: 12px;
          background: #ffffff; border: 1.5px solid #e5e7eb;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; transition: all .18s;
          box-shadow: 0 2px 8px rgba(0,0,0,.08);
          flex-shrink: 0;
        }
        .dark .pc-action-btn { background: #1f2937; border-color: #374151; }
        .pc-action-btn:hover { 
          background: #f0fdf4;
          border-color: #22c55e;
          transform: scale(1.08);
          box-shadow: 0 4px 12px rgba(34,197,94,.2);
        }
        .dark .pc-action-btn:hover { background: #065f46; border-color: #22c55e; }
        .pc-action-btn.wishlisted { 
          background: #fee2e2;
          border-color: #ef4444;
        }
        .dark .pc-action-btn.wishlisted { 
          background: #7f1d1d;
          border-color: #ef4444;
        }

        /* Body */
        .pc-body { 
          padding: 16px;
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .pc-cat {
          font-size: .75rem; font-weight: 700; letter-spacing: .08em;
          text-transform: uppercase; color: #22c55e;
          margin-bottom: 6px;
        }
        .dark .pc-cat { color: #22c55e; }

        .pc-name {
          font-size: 1rem; font-weight: 700; color: #111827;
          line-height: 1.4; margin-bottom: 10px;
          display: -webkit-box; -webkit-line-clamp: 2;
          -webkit-box-orient: vertical; overflow: hidden;
        }
        .dark .pc-name { color: #f9fafb; }

        .pc-rating {
          display: flex; align-items: center; gap: 5px;
          font-size: .8rem; color: #6b7280; margin-bottom: 12px;
        }
        .dark .pc-rating { color: #9ca3af; }
        .pc-rating .star { color: #f59e0b; }

        .pc-price-row {
          display: flex; align-items: baseline; gap: 10px; margin-bottom: 12px;
        }
        .pc-price {
          font-size: 1.35rem; font-weight: 900; color: #22c55e;
        }
        .pc-original {
          font-size: .82rem; color: #9ca3af; text-decoration: line-through; font-weight: 500;
        }

        .pc-stock {
          font-size: .8rem; color: #6b7280; margin-bottom: 0; font-weight: 600;
        }
        .dark .pc-stock { color: #9ca3af; }
        .pc-stock.low { color: #f97316; font-weight: 700; }

        /* Footer */
        .pc-footer {
          padding: 14px 16px;
          border-top: 1.5px solid #e5e7eb;
          display: flex; align-items: center; gap: 10px;
          background: #f9fafb;
        }
        .dark .pc-footer { 
          border-color: #374151;
          background: transparent;
        }

        /* Quantity Control */
        .pc-qty-ctrl {
          display: flex; align-items: center; gap: 0;
          border: 1.5px solid #e5e7eb; border-radius: 12px; overflow: hidden;
          background: #ffffff;
        }
        .dark .pc-qty-ctrl { 
          border-color: #374151;
          background: #1f2937;
        }

        .pc-qty-btn {
          width: 32px; height: 36px; display: flex; align-items: center;
          justify-content: center; background: transparent; border: none;
          cursor: pointer; transition: all .15s;
          color: #6b7280; font-weight: 700;
        }
        .dark .pc-qty-btn { color: #9ca3af; }
        .pc-qty-btn:hover:not(:disabled) { 
          background: #f0fdf4;
          color: #22c55e;
        }
        .dark .pc-qty-btn:hover:not(:disabled) { background: #065f46; }
        .pc-qty-btn:disabled { opacity: .4; cursor: not-allowed; }

        .pc-qty-val {
          padding: 0 8px; font-size: .9rem; font-weight: 800;
          color: #111827; min-width: 32px; text-align: center;
          line-height: 36px;
        }
        .dark .pc-qty-val { color: #f9fafb; }

        /* Add Button */
        .pc-add-btn {
          flex: 1; height: 38px; border: none; border-radius: 12px;
          background: linear-gradient(135deg, #22c55e, #16a34a);
          color: #ffffff; font-size: .9rem; font-weight: 800;
          cursor: pointer; display: flex; align-items: center;
          justify-content: center; gap: 6px;
          box-shadow: 0 4px 12px rgba(34,197,94,.3);
          transition: all .2s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .pc-add-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(34,197,94,.4);
        }
        .pc-add-btn:active:not(:disabled) { transform: scale(0.98); }
        .pc-add-btn:disabled {
          background: #e5e7eb; 
          color: #9ca3af;
          cursor: not-allowed; 
          box-shadow: none;
        }
        .dark .pc-add-btn:disabled { 
          background: #374151;
          color: #6b7280;
        }
      `}</style>

      <div className="pc-card">
        {/* Image area */}
        <div className="pc-img-wrap" style={{ background: bg }}>
          {isOutOfStock && <span className="pc-badge-oos">Out of Stock</span>}
          {!isOutOfStock && originalPrice > price && (
            <span className="pc-badge-off">15% OFF</span>
          )}
          <span className="pc-emoji">{emoji}</span>

          {/* Hover actions */}
          <div className="pc-actions">
            <button
              className={`pc-action-btn ${isWishlisted ? 'wishlisted' : ''}`}
              onClick={() => onWishlistToggle?.(product._id)}
              title={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              <Heart
                size={14}
                fill={isWishlisted ? '#ef4444' : 'none'}
                stroke={isWishlisted ? '#ef4444' : '#64748b'}
              />
            </button>
            <button
              className="pc-action-btn"
              onClick={() => onViewDetail?.(product)}
              title="Quick view"
            >
              <Eye size={14} stroke="#64748b" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="pc-body">
          <p className="pc-cat">{product.category || 'General'}</p>
          <p className="pc-name">{product.name}</p>
          <div className="pc-rating">
            <Star size={11} className="star" fill="#f59e0b" />
            <span>{rating}</span>
            <span style={{ color: '#cbd5e1' }}>·</span>
            <span>{Math.floor(Math.random() * 80) + 20} reviews</span>
          </div>
          <div className="pc-price-row">
            <span className="pc-price">₹{price}</span>
            {originalPrice > price && (
              <span className="pc-original">₹{originalPrice}</span>
            )}
          </div>
          <p className={`pc-stock ${product.quantity <= 5 && !isOutOfStock ? 'low' : ''}`}>
            {isOutOfStock
              ? '❌ Out of stock'
              : product.quantity <= 5
              ? `⚡ Only ${product.quantity} left`
              : `✅ ${product.quantity} in stock`}
          </p>
        </div>

        {/* Footer */}
        <div className="pc-footer">
          <div className="pc-qty-ctrl">
            <button
              className="pc-qty-btn"
              onClick={() => setQty(q => Math.max(1, q - 1))}
              disabled={qty <= 1 || isOutOfStock}
            >
              <Minus size={12} />
            </button>
            <span className="pc-qty-val">{qty}</span>
            <button
              className="pc-qty-btn"
              onClick={() => setQty(q => Math.min(product.quantity, q + 1))}
              disabled={qty >= product.quantity || isOutOfStock}
            >
              <Plus size={12} />
            </button>
          </div>
          <button
            className="pc-add-btn"
            onClick={handleAdd}
            disabled={isOutOfStock}
          >
            <ShoppingCart size={14} />
            Add
          </button>
        </div>
      </div>
    </>
  );
};

export default ProductCard;
