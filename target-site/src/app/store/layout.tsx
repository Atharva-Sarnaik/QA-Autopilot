import { CartProvider } from '@/context/CartContext';
import { NavLink } from '@/components/NavLink';

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="bg-slate-50 text-slate-900 min-h-screen flex flex-col">
      <CartProvider>
          {/* Noise: Promotional Banner */}
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white text-center py-2 text-sm font-medium tracking-wide">
            🔥 Free Express Shipping on all orders over $50! Use code <span className="font-bold bg-white/20 px-2 py-0.5 rounded ml-1">QA2026</span>
          </div>

          <header className="sticky top-0 z-40 glass border-b border-slate-200/50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
              <div className="flex-shrink-0">
                <NavLink href="/" className="font-bold text-xl text-blue-600">QA Store</NavLink>
              </div>
              <nav className="flex space-x-8">
                <NavLink href="/shop" className="text-gray-700 hover:text-blue-600 font-medium">Shop</NavLink>
                <NavLink href="/cart" className="text-gray-700 hover:text-blue-600 font-medium" id="nav-cart-link">Cart</NavLink>
              </nav>
            </div>
          </header>
          <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
            {children}
          </main>
          <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 py-12 mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <h3 className="text-white text-lg font-bold mb-4">QA Store</h3>
                <p className="text-sm">The ultimate sandbox for testing next-generation AI agents in chaotic DOM environments.</p>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-4">Quick Links</h4>
                <ul className="space-y-2 text-sm">
                  <li><NavLink href="/" className="hover:text-white transition-colors">Home</NavLink></li>
                  <li><NavLink href="/shop" className="hover:text-white transition-colors">Shop Collection</NavLink></li>
                  <li><NavLink href="/cart" className="hover:text-white transition-colors">Your Cart</NavLink></li>
                </ul>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-4">Newsletter</h4>
                <div className="flex gap-2">
                  <input type="email" placeholder="Email address" className="bg-slate-800 border border-slate-700 rounded px-3 py-2 w-full text-sm focus:outline-none focus:border-blue-500" />
                  <button className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-500 transition-colors">Join</button>
                </div>
              </div>
            </div>
            <div className="text-center mt-12 text-sm">
              &copy; 2026 QA Autopilot Target Site
            </div>
          </footer>

          {/* Noise: Cookie Consent Banner */}
          <div className="fixed bottom-0 left-0 right-0 z-50 p-4 pointer-events-none">
            <div className="max-w-4xl mx-auto glass-dark text-white rounded-xl shadow-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 pointer-events-auto animate-fade-in-up">
              <div className="flex-1">
                <h3 className="font-bold text-lg mb-1 flex items-center gap-2">
                  <span>🍪</span> We value your privacy
                </h3>
                <p className="text-sm text-slate-300">
                  We use cookies to enhance your browsing experience, serve personalized ads or content, and analyze our traffic. By clicking "Accept All", you consent to our use of cookies.
                </p>
              </div>
              <div className="flex flex-shrink-0 gap-3">
                <button className="px-5 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors">
                  Reject All
                </button>
                <button className="px-5 py-2.5 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/30 transition-all active:scale-95">
                  Accept All
                </button>
              </div>
            </div>
          </div>
      </CartProvider>
    </div>
  );
}
