import { useState, useMemo } from 'react';
import { Search, ShoppingCart, Star, MapPin, Filter } from 'lucide-react';

const PRODUCTS = [
  { id: '1', name: 'Red Tomato', price: 12.50, rating: 4.9, image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&q=80&w=500' },
  { id: '2', name: 'White Rice', price: 15.00, rating: 4.8, image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=500' },
  { id: '3', name: 'Green Cabbage', price: 8.20, rating: 4.7, image: 'https://images.unsplash.com/photo-1550159930-40144aa41bc7?auto=format&fit=crop&q=80&w=500' },
  { id: '4', name: 'Organic Corn', price: 10.00, rating: 4.9, image: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&q=80&w=500' },
];

export default function Marketplace() {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('none');

  const filteredProducts = useMemo(() => {
    let result = [...PRODUCTS].filter(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (sortBy === 'price-low') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [searchTerm, sortBy]);

  return (
    <div className="flex flex-col bg-stone-bg min-h-screen">
      {/* Header */}
      <header className="px-8 pt-12 pb-6 flex items-center justify-between border-b border-stone-200 bg-white sticky top-0 z-20">
        <div className="flex items-center gap-3">
           <div className="w-10 h-7 bg-green-900 rounded-lg flex items-center justify-center shadow-md">
              <span className="text-[10px] font-bold text-white uppercase italic">AG</span>
           </div>
           <div>
             <div className="flex items-center gap-1 text-xs font-bold text-stone-800 font-display">
               <MapPin size={12} className="text-agri-green" />
               <span>Pahlawan, Surabaya</span>
             </div>
             <p className="text-[9px] uppercase font-bold text-stone-400 tracking-widest mt-0.5">Community Cooperative</p>
           </div>
        </div>
        <button className="relative p-3 rounded-2xl bg-stone-50 border border-stone-100 shadow-sm hover:scale-105 transition-transform text-agri-green">
           <ShoppingCart size={22} />
           <span className="absolute -top-1 -right-1 w-5 h-5 bg-orange-600 rounded-full text-[10px] font-bold text-white flex items-center justify-center border-2 border-white">2</span>
        </button>
      </header>

      {/* Grid Content */}
      <div className="p-8">
        <h2 className="text-3xl font-serif font-bold text-agri-green mb-8">Supply Chain</h2>

        {/* Deliveries Promo */}
        <div className="bg-stone-800 rounded-[40px] p-8 flex items-center relative overflow-hidden h-60 shadow-2xl mb-10 border border-stone-700">
           <div className="z-10 flex flex-col gap-3">
              <span className="text-stone-400 font-bold text-[10px] uppercase tracking-widest">Global Logistics</span>
              <h3 className="text-4xl font-serif font-bold text-white leading-tight">
                <span className="text-agri-accent italic">100% Free</span> <br /> Shipping
              </h3>
              <p className="text-[10px] font-bold text-stone-500 tracking-widest">Cooperative Orders above $2,000</p>
              <button className="bg-agri-accent text-stone-900 px-8 py-3 rounded-2xl text-xs font-extrabold uppercase tracking-tighter w-fit mt-3 shadow-lg shadow-agri-accent/20 active:scale-95 transition-all">Claim Promo</button>
           </div>
           <div className="absolute right-[-40px] top-4 w-60 h-52 pointer-events-none opacity-40 grayscale invert">
              <img src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=300" className="w-full h-full object-contain rotate-[-15deg]" alt="Truck" />
           </div>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
           <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
              <input 
                type="text" 
                placeholder="Search catalog..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-4 rounded-3xl bg-white border border-stone-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-agri-green/20 font-medium text-stone-800"
              />
           </div>
           <div className="relative">
              <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={16} />
              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full md:w-48 pl-12 pr-10 py-4 rounded-3xl bg-white border border-stone-100 shadow-sm appearance-none focus:outline-none focus:ring-2 focus:ring-agri-green/20 font-bold text-xs uppercase tracking-widest text-stone-600 cursor-pointer"
              >
                 <option value="none">Sort By</option>
                 <option value="price-low">Price: Low to High</option>
                 <option value="price-high">Price: High to Low</option>
                 <option value="rating">Top Rated</option>
              </select>
           </div>
        </div>

        {/* Product List */}
        <section className="pb-16">
           <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-serif font-bold text-agri-green">Market Catalog</h3>
              <span className="text-stone-400 text-[10px] font-bold uppercase tracking-widest">{filteredProducts.length} Products Found</span>
           </div>
           
           <div className="grid grid-cols-1 gap-6">
              {filteredProducts.map(product => (
                <div key={product.id} className="agri-card flex items-center gap-5 p-4 hover:shadow-lg transition-all group cursor-pointer border-transparent hover:border-stone-200">
                   <div className="w-24 h-24 rounded-3xl overflow-hidden relative shadow-inner shrink-0">
                      <img src={product.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt={product.name} />
                      <div className="absolute inset-0 bg-black/5"></div>
                   </div>
                   <div className="flex-1">
                      <p className="text-[9px] uppercase font-bold text-stone-400 tracking-widest mb-1">Authenticated Origin</p>
                      <h4 className="text-lg font-serif font-bold text-stone-800 mb-1 leading-none">{product.name}</h4>
                      <div className="flex items-center gap-1.5 text-orange-500">
                         <Star size={12} className="fill-current" />
                         <span className="text-[10px] font-extrabold text-stone-400 tracking-tighter">{product.rating}</span>
                      </div>
                   </div>
                   <div className="text-right flex flex-col items-end gap-1 px-2">
                      <span className="text-xl font-serif font-bold text-green-900">${product.price.toFixed(2)}</span>
                      <span className="text-[8px] text-agri-green font-extrabold uppercase tracking-widest px-2 py-1 bg-green-50 rounded-lg">Verified B2B</span>
                   </div>
                </div>
              ))}
           </div>
        </section>
      </div>
    </div>
  );
}
