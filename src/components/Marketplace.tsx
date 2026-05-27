import React, { useState } from 'react';
import { Search, Filter, BadgeCheck, Star, ShoppingCart, ArrowRight, MapPin, X, Info, MessageCircle, Map, Video as VideoIcon, DollarSign, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Product {
  id: string;
  name: string;
  price: number;
  rating: number;
  reviews: number;
  image: string;
  badge?: { icon: React.ElementType, text: string };
  seller?: string;
  description: string;
  stock: number;
  category: string;
}

const products: Product[] = [
  {
    id: '1',
    name: 'Optimum Yield Tomato Seeds (500g)',
    price: 24.50,
    rating: 4.9,
    reviews: 128,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBcVBE-L40bp3uyRiKZj2ZgYdzQTg1LpWXK8KKxf09wOUWhAkRisaa7khJWhvQ_AZcoFHvfADtraP_5AkMfi9JdFvx_nnLlPErLhJAdam8mw56WpXuBkUq5fYjfA80fg8MbWJbWMcQhTNdT28KAoXqG8zougx1EfzD_0B44EAkjH6c7wx7GnXNstwx_kgtsDzy5zwfj-o8_NlpYX_B1HQ4OQYeEmPZvQqLvuKAUteE9QBj5v2t9ttAGGH09KISU1dEXnT2WfM5GIDY',
    badge: { icon: BadgeCheck, text: 'Verified Farmer' },
    seller: 'Green Acres Seed Co.',
    description: 'High-yield heritage tomato seeds optimized for varying climates. Guaranteed 95% germination rate within 7-10 days. Suitable for both greenhouse and open-field cultivation.',
    stock: 145,
    category: 'Seeds'
  },
  {
    id: '2',
    name: 'AgriSense Soil Moisture Probe v2',
    price: 145.00,
    rating: 4.7,
    reviews: 84,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBaWIj6z11AW5g1enIYvWijIPiJ_8cCqBMKERNrOkltkWwKWVuW3tUuYlEyx1_fXLHNG4TTUp_CdRJ5wBh72Oes83Bz3BfUSvh8vd-pAzDUs7MBvJbBv6KMFyramGZmBEFjvAIGIwwNYqaDbxl20lqt2a4rB_SVgfQY3LP28g6XURDF391k-0c5BdjnY7Ese-5_fgmLZuJQlWnNnwm0CaUbxi5PMb7NiWgBRo6Pa3h23LZGxx42fHAOUeDOgaddvZezd7zR31DkeeY',
    badge: { icon: MapPin, text: 'Nearby (2.4km)' },
    seller: 'AgroTech Hardware',
    description: 'Professional-grade soil moisture and temperature probe. Features Bluetooth and LoRa connectivity for real-time dashboard integration. Battery lasts up to 2 years.',
    stock: 32,
    category: 'IoT Sensors'
  },
  {
    id: '3',
    name: 'Organic Bell Peppers (Basket)',
    price: 12.50,
    rating: 4.8,
    reviews: 64,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA3lwf0S2ekgLYdb38Sl_DuztB5u_kvPH6pvMQAGNSNyNmN7NmKqIMqmw0pHlpXOLxEz_AIausCAhCoLeUvpfWViMF9pezcLGwkMC65o9cBXb5vzcwuWOPjJmM169mX42eriZpNKHshOdMiE12_u3CmwILBj__sb_FQjroRnwybVCMjyAl-2AWfJvg4Fj2CR7sQEcn2fBDRrSWX7EYywzkUd5UdQUYzsOeVO2cTtWDOtA9ZKfxs1YCfEABVVbmngCEPlhKSaW-ZrQQ',
    badge: { icon: BadgeCheck, text: 'Verified Farmer' },
    seller: 'Sunrise Valley Farms',
    description: 'Freshly harvested, pesticide-free bell peppers. A mix of red, yellow, and green varieties. Perfect for retail or farm-to-table restaurants.',
    stock: 50,
    category: 'Harvests'
  },
  {
    id: '4',
    name: 'Premium Organic Compost (20kg)',
    price: 35.00,
    rating: 4.9,
    reviews: 215,
    image: 'https://images.unsplash.com/photo-1585408664426-30b1e4282845?auto=format&fit=crop&q=80&w=600',
    badge: { icon: BadgeCheck, text: 'Top Rated' },
    seller: 'EcoGrow Fertilizers',
    description: 'Rich, dark organic compost teeming with beneficial microbes. Improves soil structure, water retention, and provides a slow release of essential nutrients.',
    stock: 200,
    category: 'Fertilizers'
  },
  {
    id: '5',
    name: 'Heavy Duty Forged Trowel',
    price: 18.99,
    rating: 4.6,
    reviews: 42,
    image: 'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&q=80&w=600',
    badge: { icon: MapPin, text: 'Nearby (5.1km)' },
    seller: 'SteelCraft Tools',
    description: 'Hand-forged carbon steel trowel with an ergonomic hardwood handle. Built to last a lifetime and slice through compacted soil with ease.',
    stock: 85,
    category: 'Tools'
  },
  {
    id: '6',
    name: 'Smart Weather Station Mini',
    price: 189.50,
    rating: 4.5,
    reviews: 38,
    image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=600',
    badge: { icon: Info, text: 'New Arrival' },
    seller: 'ClimateTech Solutions',
    description: 'Compact wireless weather station that monitors rainfall, wind speed/direction, and microclimate temperature. Syncs hourly to your statistic dashboard.',
    stock: 15,
    category: 'IoT Sensors'
  },
  {
    id: '7',
    name: 'Heirloom Rainbow Carrots (Fresh)',
    price: 8.50,
    rating: 4.8,
    reviews: 112,
    image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&q=80&w=600',
    badge: { icon: BadgeCheck, text: 'Organic' },
    seller: 'Valley Organics',
    description: 'A vibrant bunch of freshly pulled heirloom carrots (purple, yellow, and orange). Naturally sweet, crisp, and packed with antioxidants.',
    stock: 40,
    category: 'Harvests'
  },
  {
    id: '8',
    name: 'Automated Drip Irrigation Kit',
    price: 85.00,
    rating: 4.7,
    reviews: 95,
    image: 'https://images.unsplash.com/photo-1530836369250-ef71a3a5e4b1?auto=format&fit=crop&q=80&w=600',
    seller: 'AquaFlow Systems',
    description: 'Complete drip irrigation starter kit for up to 50 plants. Conserves water, reduces weeds, and delivers moisture directly to the root zone. Includes programmable timer.',
    stock: 60,
    category: 'Tools'
  }
];

export default function Marketplace() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activeCategory, setActiveCategory] = useState("All Products");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedVideo, setSelectedVideo] = useState<{ id: number; title: string; views: string; img: string; } | null>(null);
  const [offerIndex, setOfferIndex] = useState(0);

  const seasonalOffers = [
    {
      id: "org-fert",
      title: "Premium Organic Fertilizer",
      description: "Boost your yield sustainably with 20% off all premium organic blends this planting season.",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDyqLQGj2WRn_ifD9NXmqlDnKE3uqAfuzfIFbF0bfWl0sPlU-UJf-tuMufy-Kb8phAWdzleBQ6pQp_QuIZDutotXHuDfwqtQ2uJXiRwqQZso2wnTDtfT4tTghh98Yle73anpe5tyeUqAtH47QLKWTs4RZtU73z0RzqrN_9898o9A84bY5ZBNJpFHBtP-uiXmkp0kmcdLF03Z7cKB5zRsXvwReqQPpfZ4S4yLV6YqYu_wn2x0sqgc5K-0fkl7UwEgSC5r75jtrFJ8hE"
    },
    {
      id: "smart-iot",
      title: "Smart IoT Sensors Pack",
      description: "Upgrade your farm with our 3-in-1 soil, moisture, and temperature sensors. 15% off for early birds.",
      image: "https://images.unsplash.com/photo-1586771107445-d3af28c31cb8?auto=format&fit=crop&q=80&w=800"
    },
    {
      id: "bulk-seed",
      title: "Bulk Heritage Seeds",
      description: "Get ready for the next harvest. Buy 2 get 1 free on all heritage seed varieties.",
      image: "https://images.unsplash.com/photo-1593482596486-13a86eb4f815?auto=format&fit=crop&q=80&w=800"
    }
  ];

  React.useEffect(() => {
    const interval = setInterval(() => {
      setOfferIndex((prev) => (prev + 1) % seasonalOffers.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [seasonalOffers.length]);

  const handleProductClick = (product: Product) => {
    setSelectedProduct(prev => prev?.id === product.id ? null : product);
  };

  const categories = ["All Products", "Seeds", "Fertilizers", "Tools", "Harvests", "IoT Sensors"];

  const filteredProducts = products.filter(p => {
    const matchesCategory = activeCategory === 'All Products' || p.category === activeCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6 md:space-y-8 relative">
      {/* Search and Filter Cluster */}
      <section className="flex gap-4 items-center">
        <div className="relative flex-1 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-outline-variant group-focus-within:text-secondary transition-colors" size={20} />
          <input 
            className="w-full h-12 pl-12 pr-4 bg-surface-container-lowest border border-outline-variant rounded-xl font-body-md text-body-md text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary transition-all shadow-[inset_0_0_0_1px_#E7E5E4]" 
            placeholder="Search seeds, tools, crops..." 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <button className="h-12 px-4 bg-surface-container-lowest border border-outline-variant rounded-xl flex items-center justify-center gap-2 hover:bg-surface-container-low transition-colors shadow-sm text-on-surface-variant shrink-0">
          <Filter size={20} />
          <span className="hidden sm:inline font-label-md text-label-md">Filters</span>
        </button>
      </section>

      {/* Promo Banner (Bento Style) */}
      <section className="relative w-full h-48 md:h-64 rounded-xl overflow-hidden shadow-sm flex items-center bg-primary-container text-on-tertiary">
        <AnimatePresence mode="wait">
          <motion.div
            key={seasonalOffers[offerIndex].id}
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            className="absolute inset-0 w-full h-full"
          >
            <img 
              className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-overlay" 
              alt="Promo Banner" 
              src={seasonalOffers[offerIndex].image}
            />
            <div className="absolute inset-0 z-10 p-4 md:p-8 max-w-md flex flex-col justify-center">
              <div>
                <span className="inline-block px-3 py-1 bg-secondary-container text-on-secondary-container rounded-full font-label-md text-label-md mb-2">Seasonal Discount Offer</span>
              </div>
              <h2 className="headline-md md:headline-lg text-white mb-2 font-black leading-tight drop-shadow-md">{seasonalOffers[offerIndex].title}</h2>
              <p className="font-body-md text-body-md text-white mb-4 drop-shadow-md">{seasonalOffers[offerIndex].description}</p>
              <div>
                <button className="bg-secondary text-on-secondary px-6 py-2 rounded-lg font-label-md text-label-md hover:bg-secondary/90 transition-colors font-bold shadow-lg">Shop Now</button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Featured Categories */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h3 className="headline-sm text-on-surface">Categories</h3>
        </div>
        <div className="flex overflow-x-auto gap-2 pb-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <button className="flex-shrink-0 px-4 py-2.5 flex items-center gap-2 bg-surface-container-lowest text-on-surface-variant border border-outline-variant hover:bg-surface-container-low rounded-full font-bold transition-colors">
            <MapPin size={16} className="text-secondary" /> Search by Region
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex-shrink-0 px-5 py-2.5 rounded-full font-label-md font-bold whitespace-nowrap transition-colors ${
                activeCategory === cat
                  ? "bg-secondary-container text-on-secondary-container shadow-sm border border-transparent"
                  : "bg-surface-container-lowest text-on-surface-variant border border-outline-variant hover:bg-surface-container-low"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Trending Videos (Social Commerce UI) */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h3 className="headline-sm text-on-surface">Trending Video Highlights</h3>
        </div>
        <div className="flex overflow-x-auto gap-4 pb-4 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] snap-x scroll-smooth">
          {[
            { id: 1, title: 'Harvesting Heritage Tomatoes', views: '12K', img: 'https://images.unsplash.com/photo-1592841200222-421714fc7504?auto=format&fit=crop&q=80&w=300' },
            { id: 2, title: 'Smart Irrigation Setup', views: '8.5K', img: 'https://images.unsplash.com/photo-1530836369250-ef71a3a5e4b1?auto=format&fit=crop&q=80&w=300' },
            { id: 3, title: 'Organic Soil Prep Guide', views: '24K', img: 'https://images.unsplash.com/photo-1585408664426-30b1e4282845?auto=format&fit=crop&q=80&w=300' }
          ].map((video) => (
            <div 
              key={video.id} 
              onClick={() => setSelectedVideo(video)}
              className="relative w-40 sm:w-48 aspect-[9/16] shrink-0 rounded-2xl overflow-hidden snap-center group cursor-pointer shadow-sm border border-outline-variant"
            >
               <img src={video.img} alt={video.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
               <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
               <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white cursor-pointer hover:bg-white/30 transition-colors">
                     <VideoIcon size={24} className="ml-1" />
                  </div>
               </div>
               <div className="absolute bottom-3 left-3 right-3 text-white">
                 <p className="font-bold text-sm leading-tight mb-1 line-clamp-2">{video.title}</p>
                 <span className="text-[10px] font-black uppercase tracking-wider text-white/80">{video.views} VIEWS</span>
               </div>
            </div>
          ))}
        </div>
      </section>

      {/* Product Grid */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h3 className="headline-sm text-on-surface">Trending Products</h3>
          <button className="text-secondary font-label-md font-bold flex items-center hover:underline">
            View All <ArrowRight size={16} className="ml-1" />
          </button>
        </div>
        
        {filteredProducts.length === 0 ? (
          <div className="text-center py-12 px-4">
            <p className="text-on-surface-variant">No products found matching your search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
            <AnimatePresence>
              {filteredProducts.map(product => (
                <motion.article 
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                  layoutId={`product-${product.id}`}
                  key={product.id}
                  onClick={() => handleProductClick(product)}
                  className="bg-surface-container-lowest rounded-xl shadow-[0_4px_12px_rgba(6,78,59,0.04)] border border-surface-variant overflow-hidden flex flex-col hover:shadow-[0_8px_24px_rgba(6,78,59,0.08)] transition-all duration-300 cursor-pointer"
                >
                  <div className="relative aspect-[4/3] bg-surface-container-low overflow-hidden">
                    <img 
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" 
                      alt={product.name} 
                      src={product.image}
                    />
                    {product.badge && (
                      <div className="absolute top-2 left-2 bg-secondary-container text-on-secondary-container px-2 py-0.5 rounded text-[10px] font-bold tracking-wider flex items-center gap-1 shadow-sm">
                        <product.badge.icon size={12} /> {product.badge.text}
                      </div>
                    )}
                  </div>
                  <div className="p-3 md:p-4 flex flex-col flex-1">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-body-md font-medium text-on-surface leading-tight line-clamp-2">{product.name}</h4>
                    </div>
                    <div className="flex items-center gap-1 text-on-surface-variant mb-2">
                      <Star size={16} className="text-[#F59E0B] fill-[#F59E0B]" />
                      <span className="font-data-mono text-xs font-medium">{product.rating} ({product.reviews})</span>
                    </div>

                    <div className="mt-auto pt-2 flex items-center justify-between border-t border-transparent">
                      <span className="headline-sm text-primary font-black">${product.price.toFixed(2)}</span>
                      <button 
                        aria-label="Add to cart" 
                        onClick={(e) => { e.stopPropagation(); /* Add to cart logic here */ }}
                        className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center hover:bg-primary-container hover:brightness-95 transition-all text-primary"
                      >
                        <ShoppingCart size={16} />
                      </button>
                    </div>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>

      {/* Product Detail Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProduct(null)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
            />
            <motion.div 
              initial={{ opacity: 0, y: "100%" }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-x-0 bottom-0 top-[10%] sm:top-24 sm:inset-x-auto sm:right-6 sm:w-[450px] bg-surface z-50 rounded-t-3xl sm:rounded-3xl shadow-2xl border border-outline-variant overflow-hidden flex flex-col"
            >
              {/* Product Header Info */}
              <div className="relative h-64 shrink-0 bg-surface-container-low">
                <img 
                  src={selectedProduct.image} 
                  alt={selectedProduct.name} 
                  className="w-full h-full object-cover"
                />
                <button 
                  onClick={() => setSelectedProduct(null)}
                  className="absolute top-4 right-4 w-8 h-8 bg-black/40 backdrop-blur-md rounded-full text-white flex items-center justify-center hover:bg-black/60 transition-colors"
                >
                  <X size={20} />
                </button>
                {selectedProduct.badge && (
                  <div className="absolute top-4 left-4 bg-secondary-container text-on-secondary-container px-3 py-1 rounded-lg text-xs font-bold tracking-wider flex items-center gap-1.5 shadow-md">
                    <selectedProduct.badge.icon size={14} /> {selectedProduct.badge.text}
                  </div>
                )}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 pt-12">
                   <h2 className="text-white font-bold text-xl leading-tight mb-1">{selectedProduct.name}</h2>
                   <div className="flex items-center gap-3 text-white/90">
                      <span className="font-black text-secondary text-xl">${selectedProduct.price.toFixed(2)}</span>
                      <span className="flex items-center gap-1 text-sm"><Star size={14} className="text-[#F59E0B] fill-[#F59E0B]" /> {selectedProduct.rating} ({selectedProduct.reviews})</span>
                   </div>
                </div>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto p-5 space-y-6 bg-surface-container-lowest">
                 
                 {/* Action Buttons: Cart & Negotitation */}
                 <div className="flex gap-2">
                    <button className="flex-1 bg-primary text-white py-3 rounded-xl font-bold hover:bg-primary-container hover:text-on-primary-container transition-all shadow-md flex items-center justify-center gap-2">
                       <ShoppingCart size={18} /> Add to Cart
                    </button>
                    <button className="flex-1 bg-surface-container-low border border-outline-variant text-on-surface py-3 rounded-xl font-bold hover:border-primary/50 transition-all flex items-center justify-center gap-2">
                       <DollarSign size={18} className="text-primary" /> Negotiate Bulk
                    </button>
                 </div>

                 {/* Description */}
                 <div>
                    <h3 className="font-bold text-sm text-on-surface mb-2 uppercase tracking-wider">Product Details</h3>
                    <p className="text-sm text-on-surface-variant leading-relaxed">{selectedProduct.description}</p>
                 </div>

                 {/* Farmer / Seller Profile */}
                 <div className="bg-surface-container-low p-4 rounded-2xl border border-outline-variant space-y-4 shadow-[inset_0_0_0_1px_#E7E5E4]">
                    <div className="flex items-center justify-between">
                       <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-primary/20 text-primary font-bold rounded-xl flex items-center justify-center text-lg">
                             {selectedProduct.seller?.[0] || 'S'}
                          </div>
                          <div>
                             <h4 className="font-bold text-on-surface flex items-center gap-1">
                                {selectedProduct.seller}
                                <BadgeCheck size={14} className="text-secondary" />
                             </h4>
                             <p className="text-xs text-on-surface-variant">Global G.A.P Certified • 98% Success</p>
                          </div>
                       </div>
                       <button className="p-2.5 bg-white rounded-full shadow border border-outline-variant text-primary hover:bg-primary/5 transition-colors">
                          <MessageCircle size={18} />
                       </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                       <button className="flex items-center gap-2 p-2 bg-white rounded-lg border border-outline-variant text-xs font-bold text-on-surface-variant hover:text-primary transition-colors">
                          <Map size={14} className="text-primary" /> View Farm on Map
                       </button>
                       <button className="flex items-center gap-2 p-2 bg-white rounded-lg border border-outline-variant text-xs font-bold text-on-surface-variant hover:text-primary transition-colors">
                          <VideoIcon size={14} className="text-primary" /> Harvest Process
                       </button>
                    </div>
                 </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Video Modal */}
      <AnimatePresence>
        {selectedVideo && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedVideo(null)}
              className="fixed inset-0 bg-black/90 backdrop-blur-md z-[60] flex items-center justify-center p-4"
            >
              <button 
                onClick={() => setSelectedVideo(null)}
                className="absolute top-4 right-4 sm:top-6 sm:right-6 w-10 h-10 bg-white/10 text-white rounded-full flex items-center justify-center hover:bg-white/20 transition-colors z-50"
              >
                <X size={24} />
              </button>

              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-[400px] aspect-[9/16] bg-black rounded-3xl overflow-hidden shadow-2xl border border-white/10"
              >
                <img src={selectedVideo.img} alt={selectedVideo.title} className="w-full h-full object-cover opacity-90" />
                
                {/* Simulated Play State */}
                <div className="absolute inset-0 flex items-center justify-center">
                   <div className="w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center shadow-lg shadow-primary/40 animate-pulse cursor-pointer">
                      <VideoIcon size={32} className="ml-1" />
                   </div>
                </div>

                {/* Overlays */}
                <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-2">
                   <div className="w-2 h-2 bg-error rounded-full animate-pulse" />
                   <span className="text-white text-xs font-bold label-caps">LIVE</span>
                </div>

                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-6 pt-20">
                  <h3 className="text-white font-bold text-xl leading-tight mb-2">{selectedVideo.title}</h3>
                  <div className="flex items-center justify-between">
                     <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary/30 border border-primary text-primary flex items-center justify-center text-xs font-bold">
                           F
                        </div>
                        <span className="text-white text-sm font-medium">FarmTech Solutions</span>
                     </div>
                     <span className="text-white/80 text-sm font-bold bg-white/10 px-3 py-1 rounded-full backdrop-blur-sm">{selectedVideo.views} views</span>
                  </div>
                  
                  <button className="w-full mt-4 bg-primary text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-primary-container transition-colors">
                     <ShoppingCart size={18} /> View Products Used
                  </button>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
