'use client';
import { useSearchParams } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { NavLink } from '@/components/NavLink';
import { V1_Button } from '@/components/V1_Elements';
import { V2_Button } from '@/components/V2_Elements';
import { Suspense } from 'react';
import { ShoppingBag, ArrowLeft, ShieldCheck, Truck } from 'lucide-react';

function CartContent() {
  const searchParams = useSearchParams();
  const version = searchParams.get('version') || '1';
  const { items } = useCart();

  const total = items.reduce((sum, item) => sum + item.price, 0);

  return (
    <div className="max-w-4xl mx-auto flex flex-col lg:flex-row gap-12 animate-fade-in-up">
      <div className="flex-1 space-y-8">
        <div className="flex items-center gap-4 mb-8">
          <NavLink href="/shop" className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5 text-slate-400" />
          </NavLink>
          <h1 className="text-4xl font-serif font-bold text-[#1f1f2e] tracking-tight">Your <span className="text-[#9abcc0] italic">Cart.</span></h1>
        </div>
        
        {items.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center space-y-6">
            <div className="w-16 h-16 bg-[#fcfbf9] rounded-full flex items-center justify-center mx-auto text-[#9abcc0]">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-[#1f1f2e]">Your cart is currently empty</h3>
              <p className="text-slate-400 text-sm mt-2">Looks like you haven't added anything yet.</p>
            </div>
            <NavLink href="/shop">
              <V1_Button className="mt-4 text-[11px] font-bold uppercase tracking-widest px-8">Return to Shop</V1_Button>
            </NavLink>
          </div>
        ) : (
          <div className="space-y-6">
            <ul role="list" className="space-y-4">
              {items.map((item, idx) => (
                <li key={`${item.id}-${idx}`} className="bg-white border border-slate-200 rounded-2xl p-6 flex items-center gap-6 shadow-sm">
                  <div className="w-20 h-24 bg-slate-50 rounded-xl overflow-hidden shrink-0">
                    <img src={item.img} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-[15px] font-bold text-[#1f1f2e] mb-1">{item.name}</h3>
                        <p className="text-xs text-slate-400 font-medium uppercase tracking-widest">Qty: 1</p>
                      </div>
                      <p className="text-[14px] font-serif italic text-[#1f1f2e]">${item.price.toFixed(2)}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            
            <div className="bg-white border border-slate-200 rounded-2xl p-8 space-y-6">
               <div className="flex items-center gap-3 text-slate-400">
                 <Truck className="w-4 h-4 text-[#9abcc0]" />
                 <span className="text-[11px] font-bold uppercase tracking-widest">Free Express Shipping eligible</span>
               </div>
               <div className="flex items-center gap-3 text-slate-400">
                 <ShieldCheck className="w-4 h-4 text-[#9abcc0]" />
                 <span className="text-[11px] font-bold uppercase tracking-widest">Two-year warranty included</span>
               </div>
            </div>
          </div>
        )}
      </div>

      {/* Summary Sidebar */}
      {items.length > 0 && (
        <aside className="w-full lg:w-96 shrink-0">
          <div className="bg-[#1f1f2e] text-white rounded-3xl p-8 shadow-2xl sticky top-24">
            <h2 className="text-xl font-bold mb-8 flex items-center gap-3">
              <span className="text-[#9abcc0]">Summary</span>
            </h2>
            
            <div className="space-y-6">
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-400">Subtotal</span>
                <span className="font-serif italic">${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-400">Shipping</span>
                <span className="text-[#9abcc0] font-bold uppercase tracking-widest text-[10px]">Free</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-400">Estimated Tax</span>
                <span className="font-serif italic">$0.00</span>
              </div>
              
              <div className="h-px bg-white/10 my-6" />
              
              <div className="flex justify-between items-center text-xl font-bold">
                <span>Total</span>
                <span className="text-[#9abcc0] font-serif italic">${total.toFixed(2)}</span>
              </div>
              
              <div className="pt-8">
                {version === '1' ? (
                  <NavLink href="/checkout">
                    <V1_Button id="checkout-btn" aria-label="Proceed to Checkout" className="w-full text-[11px] font-bold uppercase tracking-widest py-4 bg-[#9abcc0] hover:bg-[#88aab0] text-[#1f1f2e]">
                      Proceed to Checkout
                    </V1_Button>
                  </NavLink>
                ) : (
                  <V2_Button href={searchParams.get('version') ? `/checkout?version=${searchParams.get('version')}` : '/checkout'}>
                    Checkout
                  </V2_Button>
                )}
              </div>
              
              <div className="text-[10px] text-center text-slate-500 uppercase tracking-[0.2em] pt-4">
                Taxes calculated at checkout
              </div>
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}

export default function Cart() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-slate-400 font-serif italic animate-pulse">Opening Cart...</div>}>
      <CartContent />
    </Suspense>
  );
}
