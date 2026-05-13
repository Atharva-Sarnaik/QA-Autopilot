'use client';
import { useCart } from '@/context/CartContext';
import { useEffect } from 'react';
import { NavLink } from '@/components/NavLink';

export default function Checkout() {
  const { clearCart } = useCart();

  useEffect(() => {
    // Clear the cart when reaching the success page
    clearCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="max-w-xl mx-auto mt-16 text-center space-y-6">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
        <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
        </svg>
      </div>
      
      {/* Explicit success signal for the semantic agent */}
      <h1 id="order-success-heading" className="text-4xl font-extrabold text-gray-900 tracking-tight">
        Order Confirmed
      </h1>
      
      <p className="text-lg text-gray-500">
        Thank you for your purchase! Your order is being processed and will be shipped shortly.
      </p>

      <div className="pt-8">
        <NavLink href="/" className="text-blue-600 hover:text-blue-800 font-medium underline">
          Return to Home
        </NavLink>
      </div>
    </div>
  );
}
