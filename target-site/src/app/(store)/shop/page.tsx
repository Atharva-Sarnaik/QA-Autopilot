'use client';
import { useSearchParams } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { V1_Button } from '@/components/V1_Elements';
import { V2_Button } from '@/components/V2_Elements';
import { useState, Suspense } from 'react';
import { Filter, ChevronDown, ShoppingCart, CheckCircle } from 'lucide-react';

const products = [
  { id: 'prod_1', name: 'Premium Leather Jacket', price: 199.99, tag: 'Bestseller', img: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&q=80' },
  { id: 'prod_2', name: 'Minimalist Watch', price: 149.00, tag: 'New', img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80' },
  { id: 'prod_3', name: 'Wireless Headphones', price: 299.99, tag: '', img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80' },
  { id: 'prod_4', name: 'Black Shirt', price: 29.99, tag: 'Sale', img: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=500&q=80' },
  { id: 'prod_5', name: 'Eco Water Bottle', price: 34.50, tag: '', img: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500&q=80' },
  { id: 'prod_6', name: 'Classic Sunglasses', price: 89.00, tag: 'Trending', img: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500&q=80' },
  { id: 'prod_7', name: 'Mechanical Keyboard', price: 129.99, tag: '', img: 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=500&q=80' },
  { id: 'prod_8', name: 'White Ceramic Mug', price: 12.99, tag: '', img: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=500&q=80' }
];

function ShopContent() {
  const searchParams = useSearchParams();
  const version = searchParams.get('version') || '1';
  const { addToCart } = useCart();
  const [addedItems, setAddedItems] = useState<Record<string, boolean>>({});

  const handleAddToCart = (product: typeof products[0]) => {
    addToCart(product);
    setAddedItems(prev => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedItems(prev => ({ ...prev, [product.id]: false }));
    }, 2000);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-12 animate-fade-in-up">
      {/* Premium Filter Sidebar */}
      <aside className="w-full lg:w-72 flex-shrink-0 space-y-12">
        <div>
          <div className="flex items-center gap-2 mb-6">
            <Filter className="w-4 h-4 text-[#9abcc0]" />
            <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">Refine by</h3>
          </div>
          
          <div className="space-y-8">
            <div>
              <h4 className="text-sm font-bold text-[#1f1f2e] mb-4">Categories</h4>
              <ul className="space-y-4">
                {['All Products', 'Apparel', 'Electronics', 'Accessories', 'Home Goods'].map((cat, i) => (
                  <li key={i} className="flex items-center group cursor-pointer">
                    <div className={`w-5 h-5 rounded-md border border-slate-200 flex items-center justify-center transition-all group-hover:border-[#9abcc0] ${i === 0 ? 'bg-[#1f1f2e] border-[#1f1f2e]' : 'bg-white'}`}>
                      {i === 0 && <div className="w-1.5 h-1.5 rounded-full bg-[#9abcc0]" />}
                    </div>
                    <span className={`ml-3 text-[13px] transition-colors ${i === 0 ? 'text-[#1f1f2e] font-bold' : 'text-slate-500 group-hover:text-[#9abcc0]'}`}>{cat}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            <div>
              <h4 className="text-sm font-bold text-[#1f1f2e] mb-4">Price Range</h4>
              <div className="flex items-center gap-3">
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-bold">$</span>
                  <input type="text" placeholder="Min" className="w-full bg-white border border-slate-200 rounded-xl pl-6 pr-3 py-2.5 text-[13px] focus:outline-none focus:ring-1 focus:ring-[#9abcc0] transition-all" />
                </div>
                <div className="h-px w-2 bg-slate-300" />
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-bold">$</span>
                  <input type="text" placeholder="Max" className="w-full bg-white border border-slate-200 rounded-xl pl-6 pr-3 py-2.5 text-[13px] focus:outline-none focus:ring-1 focus:ring-[#9abcc0] transition-all" />
                </div>
              </div>
              <button className="w-full mt-6 bg-white border border-slate-200 text-[#1f1f2e] text-[10px] font-bold uppercase tracking-widest py-3 rounded-xl hover:bg-slate-50 transition-all shadow-sm">
                Apply Filter
              </button>
            </div>
          </div>
        </div>
        
        {/* Ad Placeholder or Feature */}
        <div className="bg-[#1f1f2e] rounded-2xl p-8 text-white relative overflow-hidden">
          <div className="relative z-10">
            <h4 className="font-serif italic text-2xl mb-2 text-[#9abcc0]">Agentic Sale</h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-6">Automate your shopping flow with QA Autopilot. Up to 50% off select items.</p>
            <button className="text-[10px] font-bold uppercase tracking-widest border-b border-[#9abcc0] pb-1 text-[#9abcc0]">Shop Sale</button>
          </div>
          <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-[#9abcc0]/10 rounded-full blur-2xl" />
        </div>
      </aside>

      {/* Main Product Grid */}
      <div className="flex-1 space-y-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-8">
          <div>
            <h1 className="text-4xl font-serif font-bold text-[#1f1f2e] tracking-tight">Shop <span className="text-[#9abcc0] italic">Collection.</span></h1>
            <p className="text-slate-400 text-sm mt-2 font-medium">Curated items for the modern DOM environment.</p>
          </div>
          
          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Sort:</div>
            <div className="relative flex-1 md:flex-none">
              <select className="appearance-none bg-white border border-slate-200 rounded-xl py-2.5 pl-4 pr-10 text-[13px] font-semibold text-[#1f1f2e] focus:outline-none focus:ring-1 focus:ring-[#9abcc0] shadow-sm w-full md:w-56 cursor-pointer">
                <option>Featured Selection</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
                <option>Newest Arrivals</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-y-12 gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <div key={product.id} className="group flex flex-col">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-slate-100 mb-6">
                {product.tag && (
                  <div className="absolute top-4 left-4 z-10">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-white/90 backdrop-blur-sm text-[#1f1f2e] shadow-sm border border-slate-100">
                      {product.tag}
                    </span>
                  </div>
                )}
                
                <img 
                  src={product.img} 
                  alt={product.name} 
                  className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-in-out"
                />
                
                <div className="absolute inset-0 bg-[#1f1f2e]/0 group-hover:bg-[#1f1f2e]/10 transition-all duration-500" />
              </div>
              
              <div className="flex flex-col flex-1 px-1">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="text-[15px] font-bold text-[#1f1f2e] tracking-tight group-hover:text-[#9abcc0] transition-colors">
                    {product.name}
                  </h3>
                </div>
                <p className="text-[14px] font-serif italic text-slate-400 mb-6">${product.price.toFixed(2)}</p>
                
                <div className="mt-auto">
                  {version === '1' ? (
                    <V1_Button
                      id={`add-to-cart-${product.id}`}
                      aria-label={`Add ${product.name} to cart`}
                      onClick={() => handleAddToCart(product)}
                      className="w-full text-[11px] uppercase tracking-[0.15em] py-3.5 flex items-center justify-center gap-2"
                    >
                      {addedItems[product.id] ? (
                        <span className="flex items-center gap-2 text-[#9abcc0]"><CheckCircle className="w-4 h-4" /> Added</span>
                      ) : (
                        <span className="flex items-center gap-2"><ShoppingCart className="w-4 h-4" /> Add to Cart</span>
                      )}
                    </V1_Button>
                  ) : (
                    <V2_Button onClick={() => handleAddToCart(product)}>
                      {addedItems[product.id] ? 'Added!' : 'Add to Cart'}
                    </V2_Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Shop() {
  return (
    <Suspense fallback={<div className="animate-pulse py-20 text-center text-slate-400 font-serif italic">Loading Collection...</div>}>
      <ShopContent />
    </Suspense>
  );
}
