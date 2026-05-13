'use client';
import { useSearchParams } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { V1_Button } from '@/components/V1_Elements';
import { V2_Button } from '@/components/V2_Elements';
import { useState, Suspense } from 'react';

const products = [
  { id: 'prod_1', name: 'Premium Leather Jacket', price: 199.99, tag: 'Bestseller', img: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&q=80' },
  { id: 'prod_2', name: 'Minimalist Watch', price: 149.00, tag: 'New', img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80' },
  { id: 'prod_3', name: 'Wireless Noise-Canceling Headphones', price: 299.99, tag: '', img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80' },
  { id: 'prod_4', name: 'Black Shirt', price: 29.99, tag: 'Sale', img: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=500&q=80' },
  { id: 'prod_5', name: 'Eco-Friendly Water Bottle', price: 34.50, tag: '', img: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500&q=80' },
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
    <div className="flex flex-col lg:flex-row gap-8 animate-fade-in-up">
      {/* Noise: Filter Sidebar */}
      <aside className="w-full lg:w-64 flex-shrink-0 space-y-8">
        <div>
          <h3 className="text-lg font-bold mb-4">Categories</h3>
          <ul className="space-y-3">
            {['All Products', 'Apparel', 'Electronics', 'Accessories', 'Home Goods'].map((cat, i) => (
              <li key={i} className="flex items-center">
                <input type="checkbox" id={`cat-${i}`} className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer" defaultChecked={i === 0} />
                <label htmlFor={`cat-${i}`} className="ml-3 text-sm text-gray-600 cursor-pointer hover:text-gray-900">{cat}</label>
              </li>
            ))}
          </ul>
        </div>
        
        <div>
          <h3 className="text-lg font-bold mb-4">Price Range</h3>
          <div className="flex items-center gap-2">
            <input type="text" placeholder="Min" className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm" />
            <span className="text-gray-400">-</span>
            <input type="text" placeholder="Max" className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm" />
          </div>
          <button className="w-full mt-4 bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium py-2 rounded text-sm transition-colors">Apply Filter</button>
        </div>
      </aside>

      {/* Main Product Grid */}
      <div className="flex-1 space-y-6">
        <div className="flex justify-between items-end border-b pb-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">Shop Collection</h1>
            <p className="text-slate-500 mt-2">Showing all {products.length} items</p>
          </div>
          <select className="border border-gray-300 rounded-md py-1.5 pl-3 pr-8 text-sm text-gray-700 bg-white shadow-sm focus:outline-none focus:ring-1 focus:ring-blue-500">
            <option>Sort by Featured</option>
            <option>Price: Low to High</option>
            <option>Price: High to Low</option>
            <option>Newest Arrivals</option>
          </select>
        </div>

        <div className="grid grid-cols-1 gap-y-10 gap-x-6 sm:grid-cols-2 lg:grid-cols-3 xl:gap-x-8">
          {products.map((product) => (
            <div key={product.id} className="group relative border border-slate-100 p-4 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 bg-white flex flex-col">
              
              {product.tag && (
                <div className="absolute top-6 left-6 z-10">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 shadow-sm">
                    {product.tag}
                  </span>
                </div>
              )}

              <div className="min-h-64 aspect-w-1 aspect-h-1 w-full overflow-hidden rounded-xl bg-gray-100 relative mb-4">
                <img 
                  src={product.img} 
                  alt={product.name} 
                  className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              
              <div className="flex flex-col flex-1">
                <h3 className="text-base font-bold text-slate-900 line-clamp-1 mb-1">
                  {product.name}
                </h3>
                <p className="text-sm font-medium text-slate-500 mb-4">${product.price.toFixed(2)}</p>
                
                <div className="mt-auto relative z-10 w-full">
                  {version === '1' ? (
                    <V1_Button
                      id={`add-to-cart-${product.id}`}
                      aria-label={`Add ${product.name} to cart`}
                      onClick={() => handleAddToCart(product)}
                      className="w-full text-sm font-semibold py-2.5"
                    >
                      {addedItems[product.id] ? 'Added to Cart!' : 'Add to Cart'}
                    </V1_Button>
                  ) : (
                    <V2_Button onClick={() => handleAddToCart(product)}>
                      {addedItems[product.id] ? 'Added to Cart!' : 'Add to Cart'}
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
    <Suspense fallback={<div className="animate-pulse flex space-x-4"><div className="flex-1 space-y-6 py-1"><div className="h-2 bg-slate-200 rounded"></div></div></div>}>
      <ShopContent />
    </Suspense>
  );
}
