import React from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, ShoppingCart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CartDrawer = ({ open, onClose, cartItems, updateQuantity, removeItem }) => {
  const navigate = useNavigate();
  const subtotal = cartItems.reduce((a, i) => a + (i.retail_price || i.price || 0) * i.cartQuantity, 0);
  const delivery = cartItems.length > 0 ? 10 : 0;
  const total = subtotal + delivery;

  return (
    <>
      <style>{`
        .cd-overlay {
          position: fixed; inset: 0; z-index: 400;
          background: rgba(0,0,0,.45);
          backdrop-filter: blur(3px);
          opacity: 0; pointer-events: none;
          transition: opacity .28s ease;
        }
        .cd-overlay.open { opacity: 1; pointer-events: all; }

        .cd-drawer {
          position: fixed; top: 0; right: 0; bottom: 0;
          width: 380px; max-width: 95vw;
          background: #fff;
          box-shadow: -8px 0 40px rgba(0,0,0,.15);
          z-index: 401;
          display: flex; flex-direction: column;
          transform: translateX(100%);
          transition: transform .3s cubic-bezier(.4,0,.2,1);
        }
        .dark .cd-drawer { background: #1e293b; }
        .cd-drawer.open { transform: translateX(0); }

        .cd-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 20px 20px 16px;
          border-bottom: 1px solid #f1f5f9;
        }
        .dark .cd-header { border-color: #334155; }

        .cd-title {
          display: flex; align-items: center; gap: 10px;
          font-size: 1.1rem; font-weight: 800; color: #0f172a;
        }
        .dark .cd-title { color: #f1f5f9; }

        .cd-count {
          background: #22c55e; color: #fff;
          font-size: .72rem; font-weight: 700;
          padding: 2px 8px; border-radius: 99px;
        }

        .cd-close {
          width: 32px; height: 32px; border-radius: 50%; border: none;
          background: #f8fafc; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: background .18s; color: #64748b;
        }
        .dark .cd-close { background: #334155; color: #94a3b8; }
        .cd-close:hover { background: #fee2e2; color: #ef4444; }

        .cd-body { flex: 1; overflow-y: auto; padding: 16px 20px; }

        .cd-empty {
          display: flex; flex-direction: column;
          align-items: center; justify-content: center;
          height: 100%; gap: 16px; color: #94a3b8; text-align: center;
          padding: 40px;
        }
        .cd-empty-icon {
          width: 80px; height: 80px; border-radius: 50%;
          background: #f0fdf4; display: flex; align-items: center;
          justify-content: center; font-size: 2.2rem;
        }
        .cd-empty h3 { font-size: 1.05rem; font-weight: 700; color: #475569; }
        .dark .cd-empty h3 { color: #94a3b8; }
        .cd-empty p { font-size: .88rem; max-width: 200px; line-height: 1.5; }

        .cd-shop-btn {
          padding: 10px 24px; border-radius: 50px; border: none;
          background: linear-gradient(135deg,#22c55e,#16a34a);
          color: #fff; font-weight: 700; font-size: .9rem;
          cursor: pointer; box-shadow: 0 4px 12px rgba(34,197,94,.3);
          transition: all .2s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .cd-shop-btn:hover { 
          transform: translateY(-2px); 
          box-shadow: 0 6px 16px rgba(34,197,94,.4); 
        }
        .cd-shop-btn:active { 
          transform: translateY(1px) scale(0.97); 
          box-shadow: 0 2px 6px rgba(34,197,94,.3); 
        }

        .cd-item {
          display: flex; gap: 12px;
          padding: 14px 0; border-bottom: 1px solid #f1f5f9;
        }
        .dark .cd-item { border-color: #334155; }
        .cd-item:last-child { border-bottom: none; }

        .cd-item-img {
          width: 58px; height: 58px; border-radius: 14px;
          flex-shrink: 0; display: flex; align-items: center;
          justify-content: center; font-size: 1.8rem;
        }

        .cd-item-info { flex: 1; min-width: 0; }
        .cd-item-name {
          font-size: .9rem; font-weight: 700; color: #0f172a;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
          margin-bottom: 2px;
        }
        .dark .cd-item-name { color: #f1f5f9; }
        .cd-item-cat {
          font-size: .72rem; color: #94a3b8; margin-bottom: 6px;
        }
        .cd-item-price {
          font-size: .95rem; font-weight: 800; color: #16a34a;
        }

        .cd-item-controls {
          display: flex; flex-direction: column;
          align-items: flex-end; justify-content: space-between;
        }

        .cd-remove {
          width: 26px; height: 26px; border-radius: 50%; border: none;
          background: #fef2f2; cursor: pointer; color: #ef4444;
          display: flex; align-items: center; justify-content: center;
          transition: background .18s;
        }
        .cd-remove:hover { background: #fee2e2; }

        .cd-qty {
          display: flex; align-items: center;
          border: 1.5px solid #e2e8f0; border-radius: 10px; overflow: hidden;
        }
        .dark .cd-qty { border-color: #334155; }

        .cd-qty-btn {
          width: 28px; height: 28px; border: none; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          background: #f8fafc; color: #475569; transition: background .15s;
        }
        .dark .cd-qty-btn { background: #0f172a; color: #94a3b8; }
        .cd-qty-btn:hover { background: #f0fdf4; color: #16a34a; }
        .cd-qty-btn:disabled { opacity:.4; cursor:not-allowed; }

        .cd-qty-num {
          padding: 0 8px; font-size: .82rem; font-weight: 700;
          color: #0f172a; min-width: 24px; text-align: center;
          background: #fff;
        }
        .dark .cd-qty-num { color: #f1f5f9; background: #1e293b; }

        .cd-footer {
          border-top: 1px solid #f1f5f9; padding: 16px 20px;
          background: #fafafa;
        }
        .dark .cd-footer { border-color: #334155; background: #1e293b; }

        .cd-row {
          display: flex; justify-content: space-between;
          font-size: .88rem; color: #64748b; margin-bottom: 8px;
        }
        .cd-total-row {
          display: flex; justify-content: space-between; align-items: center;
          font-weight: 800; font-size: 1rem; color: #0f172a;
          padding-top: 10px; margin-top: 6px;
          border-top: 2px dashed #e2e8f0;
        }
        .dark .cd-total-row { color: #f1f5f9; border-color: #334155; }
        .cd-total-price { color: #16a34a; font-size: 1.2rem; }

        .cd-checkout-btn {
          width: 100%; margin-top: 14px; padding: 14px;
          border: none; border-radius: 14px;
          background: linear-gradient(135deg,#22c55e,#16a34a);
          color: #fff; font-weight: 800; font-size: 1rem;
          cursor: pointer; display: flex; align-items: center;
          justify-content: center; gap: 8px;
          box-shadow: 0 6px 18px rgba(34,197,94,.35);
          transition: all .22s;
        }
        .cd-checkout-btn:hover { transform: translateY(-2px); box-shadow: 0 10px 24px rgba(34,197,94,.45); }

        .cd-view-cart {
          width: 100%; margin-top: 8px; padding: 10px;
          border: 2px solid #22c55e; border-radius: 14px;
          background: transparent; color: #16a34a;
          font-weight: 700; font-size: .9rem; cursor: pointer;
          transition: all .2s;
        }
        .cd-view-cart:hover { background: #f0fdf4; }
      `}</style>

      {/* Overlay */}
      <div className={`cd-overlay ${open ? 'open' : ''}`} onClick={onClose} />

      {/* Drawer */}
      <div className={`cd-drawer ${open ? 'open' : ''}`}>
        {/* Header */}
        <div className="cd-header">
          <div className="cd-title">
            <ShoppingBag size={20} color="#22c55e" />
            My Cart
            <span className="cd-count">{cartItems.length}</span>
          </div>
          <button className="cd-close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="cd-body">
          {cartItems.length === 0 ? (
            <div className="cd-empty">
              <div className="cd-empty-icon">🛒</div>
              <h3>Your cart is empty</h3>
              <p>Add some fresh groceries to get started!</p>
              <button 
                className="cd-shop-btn" 
                onClick={() => {
                  onClose();
                  navigate('/');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                Start Shopping
              </button>
            </div>
          ) : (
            cartItems.map((item, idx) => {
              const itemEmoji = {
                fruits:'🍎',vegetables:'🥦',dairy:'🥛',bakery:'🍞',
                meat:'🥩',snacks:'🍿',beverages:'🧃',
              }[item.category?.toLowerCase()] || '🛒';
              const bg = {
                fruits:'#fff7ed',vegetables:'#f0fdf4',dairy:'#eff6ff',
                bakery:'#fefce8',meat:'#fef2f2',snacks:'#fdf4ff',
                beverages:'#f5f3ff',
              }[item.category?.toLowerCase()] || '#f8fafc';

              return (
                <div key={`${item._id}-${idx}`} className="cd-item">
                  <div className="cd-item-img" style={{ background: bg }}>{itemEmoji}</div>
                  <div className="cd-item-info">
                    <p className="cd-item-name">{item.name}</p>
                    <p className="cd-item-cat">{item.category}</p>
                    <p className="cd-item-price">₹{(item.retail_price || item.price || 0) * item.cartQuantity}</p>
                  </div>
                  <div className="cd-item-controls">
                    <button className="cd-remove" onClick={() => removeItem(idx)}>
                      <Trash2 size={12} />
                    </button>
                    <div className="cd-qty">
                      <button className="cd-qty-btn" onClick={() => updateQuantity(idx, -1)} disabled={item.cartQuantity <= 1}>
                        <Minus size={11} />
                      </button>
                      <span className="cd-qty-num">{item.cartQuantity}</span>
                      <button className="cd-qty-btn" onClick={() => updateQuantity(idx, 1)} disabled={item.cartQuantity >= item.quantity}>
                        <Plus size={11} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {cartItems.length > 0 && (
          <div className="cd-footer">
            <div className="cd-row"><span>Subtotal</span><span>₹{subtotal.toFixed(0)}</span></div>
            <div className="cd-row"><span>Delivery fee</span><span>₹{delivery}</span></div>
            <div className="cd-total-row">
              <span>Total</span>
              <span className="cd-total-price">₹{total.toFixed(0)}</span>
            </div>
            <button className="cd-checkout-btn" onClick={() => { navigate('/cart'); onClose(); }}>
              <ShoppingCart size={18} /> Proceed to Checkout
            </button>
            <button className="cd-view-cart" onClick={() => { navigate('/cart'); onClose(); }}>
              View Full Cart
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default CartDrawer;
