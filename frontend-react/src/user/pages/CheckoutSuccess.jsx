import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { stripeService } from '../../services/api';

const CheckoutSuccess = () => {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const navigate = useNavigate();
  const [verifying, setVerifying] = useState(true);

  useEffect(() => {
    const verifyPayment = async () => {
      if (!sessionId) {
        navigate('/');
        return;
      }

      try {
        const cartItems = JSON.parse(localStorage.getItem('cart') || '[]');
        if (cartItems.length === 0) {
           navigate('/orders');
           return;
        }

        const items = cartItems.map(item => ({
          name: item.name,
          price: item.retail_price || item.price,
          qty: item.cartQuantity,
          product_id: item._id
        }));

        await stripeService.verifySession({ session_id: sessionId, items });
        toast.success('Payment successful! Order placed.');
        localStorage.removeItem('cart');
        navigate('/orders');
      } catch (error) {
        console.error('Verification error:', error);
        toast.error('Payment verification failed.');
        navigate('/cart');
      } finally {
        setVerifying(false);
      }
    };

    verifyPayment();
  }, [sessionId, navigate]);

  return (
    <div className="flex justify-center items-center h-[70vh] bg-transparent">
      <div className="text-center">
        {verifying ? (
          <div>
            <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Verifying Payment...</h2>
            <p className="text-gray-500 mt-2">Please do not close this window.</p>
          </div>
        ) : (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Redirecting...</h2>
          </div>
        )}
      </div>
    </div>
  );
};

export default CheckoutSuccess;
