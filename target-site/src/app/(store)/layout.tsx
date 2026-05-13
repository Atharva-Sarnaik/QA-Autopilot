'use client';

import { CartProvider } from '@/context/CartContext';
import { NavLink } from '@/components/NavLink';
import { ShoppingBag, Heart, ShieldCheck } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [showCookies, setShowCookies] = useState(false);

  // Use useEffect to check localStorage on mount
  useEffect(() => {
    const consent = localStorage.getItem('qa-cookie-consent');
    if (!consent) {
      setShowCookies(true);
    }
  }, []);

  const handleConsent = () => {
    localStorage.setItem('qa-cookie-consent', 'true');
    setShowCookies(false);
  };

  if (!showCookies && typeof window !== 'undefined' && !localStorage.getItem('qa-cookie-consent')) {
    // Show nothing while checking (prevents flash)
    // But for this demo we'll just continue
  }
  return (
    <div className="bg-[#fcfbf9] text-[#1f1f2e] min-h-screen flex flex-col font-sans selection:bg-[#9abcc0]/30">
      <CartProvider>
          {/* Refined Promotional Banner */}
          <div className="bg-[#1f1f2e] text-white text-center py-2 text-[10px] font-bold uppercase tracking-[0.2em]">
            🔥 Free Express Shipping on all orders over $50! Use code <span className="text-[#9abcc0] ml-1">QA2026</span>
          </div>

          <header className="sticky top-0 z-40 bg-[#fcfbf9]/80 backdrop-blur-md border-b border-slate-200/50">
            <div className="max-w-[1400px] mx-auto px-6 h-20 flex items-center justify-between">
              <div className="flex-shrink-0">
                <NavLink href="/" className="font-serif font-bold text-2xl tracking-tighter hover:text-[#9abcc0] transition-colors">
                  QA <span className="text-[#9abcc0] italic">Store.</span>
                </NavLink>
              </div>
              
              <nav className="hidden md:flex items-center space-x-10">
                <NavLink href="/shop" className="text-sm font-semibold uppercase tracking-widest text-[#1f1f2e] hover:text-[#9abcc0] transition-colors">Shop</NavLink>
                <NavLink href="/cart" className="text-sm font-semibold uppercase tracking-widest text-[#1f1f2e] hover:text-[#9abcc0] transition-colors flex items-center gap-2" id="nav-cart-link">
                  <ShoppingBag className="w-4 h-4" />
                  Cart
                </NavLink>
              </nav>

              <div className="flex items-center gap-6">
                <button className="text-[#1f1f2e] hover:text-[#9abcc0] transition-colors">
                  <Heart className="w-5 h-5" />
                </button>
                <NavLink href="/autopilot" className="hidden lg:block bg-[#1f1f2e] text-white text-[11px] font-bold uppercase tracking-widest px-6 py-2.5 rounded-full hover:bg-[#2d2d42] transition-all shadow-lg">
                  Go to Dashboard
                </NavLink>
              </div>
            </div>
          </header>

          <main className="flex-grow max-w-[1400px] mx-auto px-6 py-12 w-full">
            {children}
          </main>

          <footer className="bg-white border-t border-slate-200 py-20 mt-auto">
            <div className="max-w-[1400px] mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12">
              <div className="col-span-1 md:col-span-2">
                <h3 className="font-serif font-bold text-3xl mb-6">QA <span className="text-[#9abcc0] italic">Autopilot.</span></h3>
                <p className="text-slate-500 max-w-sm leading-relaxed mb-8">
                  The ultimate sandbox for testing next-generation AI agents in chaotic DOM environments. Built for the future of agentic QA.
                </p>
                <div className="flex items-center gap-3 text-[#9abcc0]">
                  <ShieldCheck className="w-5 h-5" />
                  <span className="text-xs font-bold uppercase tracking-widest">Secure Checkout Guaranteed</span>
                </div>
              </div>
              
              <div>
                <h4 className="text-[#1f1f2e] font-bold uppercase tracking-widest text-[11px] mb-6">Collections</h4>
                <ul className="space-y-4 text-sm text-slate-500">
                  <li><NavLink href="/shop?cat=apparel" className="hover:text-[#9abcc0] transition-colors">Apparel</NavLink></li>
                  <li><NavLink href="/shop?cat=electronics" className="hover:text-[#9abcc0] transition-colors">Electronics</NavLink></li>
                  <li><NavLink href="/shop?cat=accessories" className="hover:text-[#9abcc0] transition-colors">Accessories</NavLink></li>
                </ul>
              </div>

              <div>
                <h4 className="text-[#1f1f2e] font-bold uppercase tracking-widest text-[11px] mb-6">Company</h4>
                <ul className="space-y-4 text-sm text-slate-500">
                  <li><NavLink href="/" className="hover:text-[#9abcc0] transition-colors">About Us</NavLink></li>
                  <li><NavLink href="/autopilot" className="hover:text-[#9abcc0] transition-colors">Agent Dashboard</NavLink></li>
                  <li><NavLink href="/docs" className="hover:text-[#9abcc0] transition-colors">Documentation</NavLink></li>
                </ul>
              </div>
            </div>
            <div className="max-w-[1400px] mx-auto px-6 pt-12 mt-12 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              <div>&copy; 2026 QA Autopilot Target Site</div>
              <div className="flex gap-8">
                <a href="#" className="hover:text-[#9abcc0]">Privacy Policy</a>
                <a href="#" className="hover:text-[#9abcc0]">Terms of Service</a>
              </div>
            </div>
          </footer>

          {/* Premium Cookie Consent Banner */}
          {showCookies && (
            <div className="fixed bottom-6 left-6 right-6 z-50 pointer-events-none">
              <div className="max-w-[500px] bg-[#1f1f2e] text-white rounded-2xl shadow-2xl p-8 pointer-events-auto border border-white/5">
                <div className="flex items-start gap-4 mb-6">
                  <div className="p-3 bg-[#9abcc0]/20 rounded-xl text-[#9abcc0]">
                    <span>🍪</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-lg mb-1 tracking-tight">Cookie Preferences</h3>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      We use cookies to analyze our traffic and optimize your agent's training experience.
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button 
                    onClick={handleConsent}
                    className="flex-1 px-5 py-3 rounded-xl text-[11px] font-bold uppercase tracking-widest text-slate-400 hover:text-white border border-white/10 transition-colors"
                  >
                    Reject
                  </button>
                  <button 
                    onClick={handleConsent}
                    className="flex-1 px-5 py-3 rounded-xl text-[11px] font-bold uppercase tracking-widest bg-[#9abcc0] hover:bg-[#88aab0] text-[#1f1f2e] shadow-lg transition-all active:scale-95"
                  >
                    Accept All
                  </button>
                </div>
              </div>
            </div>
          )}
      </CartProvider>
    </div>
  );
}
