import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus } from 'lucide-react';

const RightCart = ({ cartItems, updateQuantity, removeItem }) => {
  const navigate = useNavigate();

  const subtotal = cartItems.reduce((acc, item) => acc + (item.retail_price || item.price) * item.cartQuantity, 0);
  const deliveryFee = cartItems.length > 0 ? 10 : 0;
  const total = subtotal + deliveryFee;

  return (
    <aside className="w-80 flex-shrink-0 hidden xl:flex flex-col gap-6">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5 flex flex-col max-h-[calc(100vh-100px)] sticky top-20">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-lg text-gray-900 dark:text-white">My Cart ({cartItems.length})</h2>
          <Link to="/cart" className="text-sm text-primary-600 font-semibold hover:text-primary-700">View Cart</Link>
        </div>

        {cartItems.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-gray-500">
            <p>Your cart is empty</p>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto space-y-4 pr-2">
              {cartItems.map((item, index) => (
                <div key={item._id} className="flex gap-3">
                  <div className="w-16 h-16 bg-gray-50 dark:bg-gray-700 rounded-xl flex-shrink-0 flex items-center justify-center p-2">
                    <img src={item.image_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&background=random`} alt={item.name} className="max-w-full max-h-full object-contain mix-blend-multiply dark:mix-blend-normal" />
                  </div>
                  <div className="flex-1 flex flex-col justify-between py-0.5">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white line-clamp-1">{item.name}</p>
                    <p className="text-sm font-bold text-gray-900 dark:text-white">₹{item.retail_price || item.price}</p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border border-gray-200 dark:border-gray-600 rounded-md overflow-hidden bg-white dark:bg-gray-800">
                        <button onClick={() => updateQuantity(index, -1)} className="px-2 py-1 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400">
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs font-semibold">{item.cartQuantity}</span>
                        <button onClick={() => updateQuantity(index, 1)} className="px-2 py-1 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400">
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <button onClick={() => removeItem(index)} className="text-red-500 hover:text-red-600 p-1">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 space-y-2">
              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(0)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                <span>Delivery Fee</span>
                <span>₹{deliveryFee}</span>
              </div>
              <div className="flex justify-between font-bold text-gray-900 dark:text-white pt-2 border-t border-dashed border-gray-200 dark:border-gray-700">
                <span>Total</span>
                <span className="text-primary-600 text-lg">₹{total.toFixed(0)}</span>
              </div>
              <button onClick={() => navigate('/cart')} className="w-full mt-4 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold transition-colors shadow-sm">
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </div>

      {/* Special Offer Widget */}
      <div className="bg-primary-50 dark:bg-primary-900/20 rounded-2xl p-5 border border-primary-100 dark:border-primary-800 flex flex-col items-start relative overflow-hidden">
        <h3 className="font-bold text-gray-900 dark:text-white mb-2 relative z-10">Special Offer</h3>
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 max-w-[60%] relative z-10">Get 10% off on orders above ₹500</p>
        <button className="px-4 py-2 bg-primary-600 text-white text-sm font-bold rounded-lg relative z-10 hover:bg-primary-700 transition-colors shadow-sm">Shop Now</button>
        <div className="absolute -right-4 -bottom-4 w-32 h-32 opacity-80 pointer-events-none">
           <div className="w-24 h-24 bg-primary-500 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg absolute bottom-4 right-4 translate-x-1/4 translate-y-1/4">
             %
           </div>
        </div>
      </div>
    </aside>
  );
};

export default RightCart;
