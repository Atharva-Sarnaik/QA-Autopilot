'use client';
import { useSearchParams } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { NavLink } from '@/components/NavLink';
import { V1_Button } from '@/components/V1_Elements';
import { V2_Button } from '@/components/V2_Elements';
import { Suspense } from 'react';

function CartContent() {
  const searchParams = useSearchParams();
  const version = searchParams.get('version') || '1';
  const { items } = useCart();

  const total = items.reduce((sum, item) => sum + item.price, 0);

  return (
    <div className="max-w-2xl mx-auto space-y-6 bg-white p-8 rounded-lg shadow-sm">
      <h1 className="text-3xl font-bold">Your Cart</h1>
      
      {items.length === 0 ? (
        <p className="text-gray-500">Your cart is empty.</p>
      ) : (
        <div className="space-y-4">
          <ul role="list" className="-my-6 divide-y divide-gray-200">
            {items.map((item, idx) => (
              <li key={`${item.id}-${idx}`} className="flex py-6">
                <div className="ml-4 flex flex-1 flex-col">
                  <div>
                    <div className="flex justify-between text-base font-medium text-gray-900">
                      <h3>{item.name}</h3>
                      <p className="ml-4">${item.price}</p>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          
          <div className="border-t border-gray-200 pt-4 flex justify-between font-bold text-lg">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>

          <div className="pt-6">
            {version === '1' ? (
              <NavLink href="/checkout">
                <V1_Button id="checkout-btn" aria-label="Proceed to Checkout" className="w-full text-lg py-3">
                  Checkout
                </V1_Button>
              </NavLink>
            ) : (
              <V2_Button href={searchParams.get('version') ? `/checkout?version=${searchParams.get('version')}` : '/checkout'}>
                Checkout
              </V2_Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Cart() {
  return (
    <Suspense fallback={<div>Loading Cart...</div>}>
      <CartContent />
    </Suspense>
  );
}
