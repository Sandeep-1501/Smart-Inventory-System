import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { salesService, stripeService } from '../../services/api';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = () => {
    const items = JSON.parse(localStorage.getItem('cart') || '[]');
    setCartItems(items);
  };

  const saveCart = (items) => {
    localStorage.setItem('cart', JSON.stringify(items));
    setCartItems(items);
  };

  const updateQuantity = (index, delta) => {
    const newCart = [...cartItems];
    const item = newCart[index];
    
    const newQty = item.cartQuantity + delta;
    if (newQty < 1) return; // Prevent 0 quantity, must use remove button
    if (newQty > item.quantity) {
      toast.warning(`Only ${item.quantity} available in stock!`);
      return;
    }
    
    item.cartQuantity = newQty;
    saveCart(newCart);
  };

  const removeItem = (index) => {
    const newCart = [...cartItems];
    newCart.splice(index, 1);
    saveCart(newCart);
  };

  const clearCart = () => {
    localStorage.removeItem('cart');
    setCartItems([]);
  };

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => total + ((item.retail_price || item.price || 0) * item.cartQuantity), 0);
  };

  const handleCheckout = async () => {
    if (cartItems.length === 0) return;
    
    setLoading(true);
    try {
      const { loadStripe } = await import('@stripe/stripe-js');
      const stripe = await loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_TYooMQauvdEDq54NiTphI7jx');
      
      const items = cartItems.map(item => ({
        name: item.name || 'Unknown Product',
        price: Number(item.retail_price || item.price || 0),
        qty: Number(item.cartQuantity || 1),
        product_id: String(item._id || 'unknown')
      }));

      // Basic validation
      if (items.some(item => item.price <= 0 || item.qty <= 0)) {
        toast.error("Cart items must have valid positive price and quantity.");
        setLoading(false);
        return;
      }

      const response = await stripeService.createCheckoutSession({ items });
      const session = response.data;

      if (session.url) {
        window.location.href = session.url;
      } else {
        toast.error("Failed to get checkout URL.");
      }
    } catch (error) {
      console.error('Checkout error:', error);
      const errorMsg = error.response?.data?.detail || error.message || 'Failed to create checkout session.';
      toast.error(`Checkout failed: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 sm:pb-0">
      <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white flex items-center gap-2">
        <ShoppingBag className="w-8 h-8 text-primary-600" /> My Cart
      </h1>
      
      {cartItems.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-lg p-12 text-center shadow-sm border border-gray-100 dark:border-gray-700">
          <p className="text-gray-500 dark:text-gray-400 text-lg mb-4">Your cart is empty.</p>
          <button onClick={() => navigate('/')} className="btn-primary">
            Start Shopping
          </button>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 shadow-sm border border-gray-100 dark:border-gray-700 rounded-lg overflow-hidden">
          <ul className="divide-y divide-gray-200 dark:divide-gray-700">
            {cartItems.map((item, index) => (
              <li key={`${item._id}-${index}`} className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">{item.name}</h3>
                  <p className="text-sm text-gray-500">{item.category}</p>
                  <p className="text-primary-600 font-bold mt-1">₹{item.retail_price || item.price}</p>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden">
                    <button 
                      onClick={() => updateQuantity(index, -1)}
                      className="p-2 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="px-4 font-medium">{item.cartQuantity}</span>
                    <button 
                      onClick={() => updateQuantity(index, 1)}
                      className="p-2 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <div className="w-24 text-right">
                    <span className="font-bold">₹{((item.retail_price || item.price || 0) * item.cartQuantity).toFixed(2)}</span>
                  </div>
                  
                  <button 
                    onClick={() => removeItem(index)}
                    className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          
          <div className="p-6 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="text-xl">
              <span className="text-gray-500 dark:text-gray-400">Total: </span>
              <span className="font-extrabold text-2xl text-gray-900 dark:text-white">₹{calculateTotal().toFixed(2)}</span>
            </div>
            
            <div className="flex gap-3 w-full sm:w-auto">
              <button 
                onClick={clearCart}
                className="btn-secondary w-full sm:w-auto"
                disabled={loading}
              >
                Clear Cart
              </button>
              <button 
                onClick={handleCheckout}
                className="btn-primary flex-1 sm:flex-none flex justify-center items-center"
                disabled={loading}
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  'Place Order'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
