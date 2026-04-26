import { Search, ChevronRight, Bell, User } from 'lucide-react';
import { View } from '../types';

export default function Home({ onNavigate }: { onNavigate: (v: View) => void }) {
  return (
    <div className="flex flex-col">
      {/* Header */}
      <header className="px-8 h-16 border-b border-surface-variant/30 bg-white flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
            <div className="w-4 h-4 bg-white rounded-full opacity-20"></div>
          </div>
          <span className="text-xl font-h1 font-bold tracking-tighter text-primary uppercase">AGRIVERSE</span>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-surface-container-low rounded-full border border-surface-variant/50">
           <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
           <span className="text-[10px] font-label-caps font-bold text-on-surface-variant uppercase tracking-tighter">AI Active</span>
        </div>
      </header>

      {/* Hero */}
      <div className="px-6 pt-6">
        <div className="w-full h-80 rounded-[40px] overflow-hidden relative shadow-2xl border-4 border-white">
          <img 
            src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=1000" 
            className="w-full h-full object-cover"
            alt="Hero"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-transparent flex flex-col justify-end p-8">
             <span className="text-white/70 text-[10px] font-label-caps font-bold uppercase tracking-widest mb-1 font-manrope">Location Update</span>
             <h2 className="text-white text-4xl font-h1 font-bold leading-none mb-3">Sidoarjo, Indo</h2>
             <p className="text-white/80 text-sm max-w-[220px] font-manrope">Precision monitoring for Field 04 • South Ridge</p>
          </div>
          <button 
            onClick={() => onNavigate('community')}
            className="absolute top-6 right-6 p-3 glass rounded-full text-primary shadow-xl hover:scale-110 transition-transform"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* Categories */}
      <section className="px-8 mt-10">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-2xl font-h2 font-bold text-primary">Operations</h3>
          <button className="text-on-surface-variant text-xs font-label-caps font-bold uppercase tracking-widest hover:text-primary transition-colors">All Views</button>
        </div>
        <div className="grid grid-cols-4 gap-4">
          <CategoryItem label="Ai bot" icon="bot" onClick={() => onNavigate('ai')} />
          <CategoryItem label="Climate" icon="cloud-rain" onClick={() => onNavigate('monitoring')} />
          <CategoryItem label="Market" icon="shopping-bag" onClick={() => onNavigate('marketplace')} />
          <CategoryItem label="Stats" icon="bar-chart-3" onClick={() => onNavigate('stats')} />
        </div>
      </section>

      {/* Popular Information */}
      <section className="px-8 mt-10 pb-10">
        <h3 className="text-2xl font-h2 font-bold text-primary mb-6">Network Insights</h3>
        <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
          <InfoCard 
            title="Yield Analytics"
            image="https://images.unsplash.com/photo-1611974714025-e8a496f9c8ba?auto=format&fit=crop&q=80&w=500" 
          />
          <InfoCard 
             title="Pest Control"
             image="https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&q=80&w=500" 
          />
          <InfoCard 
             title="Soil Texture"
             image="https://images.unsplash.com/photo-1628352081506-83c43143de6d?auto=format&fit=crop&q=80&w=500" 
          />
        </div>
      </section>
    </div>
  );
}

function CategoryItem({ label, icon, onClick }: { label: string, icon: string, onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex flex-col items-center gap-3">
      <div className="w-full aspect-square rounded-2xl bg-white border border-surface-variant shadow-sm flex items-center justify-center transition-all hover:shadow-lg hover:border-primary group">
        <img src={`https://api.iconify.design/lucide:${icon}.svg?color=%230f5238`} alt={label} className="w-7 h-7 transition-transform group-hover:scale-110" />
      </div>
      <span className="text-[10px] font-label-caps font-bold text-on-surface-variant uppercase tracking-widest">{label}</span>
    </button>
  );
}

function InfoCard({ title, image }: { title: string, image: string }) {
  return (
    <div className="min-w-[200px] h-48 rounded-[32px] overflow-hidden relative shadow-lg border-2 border-white group cursor-pointer">
      <img src={image} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" alt={title} />
      <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent flex items-end p-6">
        <span className="text-white text-xs font-h3 font-bold italic tracking-wide">{title}</span>
      </div>
    </div>
  );
}
