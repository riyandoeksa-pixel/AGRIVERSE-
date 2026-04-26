import React, { useState } from 'react';
import { ArrowLeft, UserCircle } from 'lucide-react';
import { motion } from 'motion/react';
import ProfileModal from './UserProfile';

export default function Community({ onBack }: { onBack: () => void }) {
  const [showProfile, setShowProfile] = useState(false);
  const [selectedPublicUserId, setSelectedPublicUserId] = useState<string | null>(null);
  const MOCK_USER_ID = 'current_farmer_123'; // In a real app, this comes from auth

  return (
    <div className="bg-stone-bg min-h-screen flex flex-col">
       <header className="px-8 h-16 border-b border-stone-200 bg-white flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
             <button onClick={onBack} className="p-2 hover:bg-stone-100 rounded-xl transition-colors text-stone-400 hover:text-agri-green">
                <ArrowLeft size={22} />
             </button>
             <h1 className="text-xl font-bold font-serif text-agri-green tracking-tight italic">Operations Hub</h1>
          </div>
          <div className="flex items-center gap-4">
             <button 
               onClick={() => setShowProfile(true)}
               className="p-2 bg-stone-50 rounded-xl text-stone-500 hover:text-agri-green transition-colors"
             >
                <UserCircle size={22} />
             </button>
             <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-[9px] font-bold text-stone-400 uppercase tracking-widest italic">agriversemember_active</span>
             </div>
          </div>
       </header>

       {showProfile && (
         <ProfileModal userId={MOCK_USER_ID} onClose={() => setShowProfile(false)} />
       )}

       {selectedPublicUserId && (
         <ProfileModal userId={selectedPublicUserId} onClose={() => setSelectedPublicUserId(null)} readOnly />
       )}

       <div className="px-8 py-8 pb-32">
          <div className="rounded-[40px] overflow-hidden h-64 shadow-xl mb-10 relative border-2 border-white">
             <img 
               src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=1000" 
               className="w-full h-full object-cover"
               alt="Community"
             />
             <div className="absolute inset-0 bg-gradient-to-t from-stone-900/40 to-transparent"></div>
          </div>

          <div className="flex justify-between items-start mb-6">
             <div>
                <h2 className="text-3xl font-serif font-bold text-agri-green mb-1">Agriverse Network</h2>
                <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest tracking-tighter">Global Farmer Cooperative • South Ridge</p>
             </div>
             <div className="p-4 bg-white rounded-3xl border border-stone-100 shadow-sm text-center">
                <p className="text-lg font-serif font-bold text-green-900 leading-none">1.2k</p>
                <p className="text-[8px] font-bold text-stone-400 uppercase tracking-widest mt-1">Founders</p>
             </div>
          </div>
          
          <p className="text-stone-600 text-sm leading-relaxed mb-8 font-medium">
            Join our collaborative space for modern agriculture. Share precision tactics, identify pest variants across regions, and optimize your local supply chain through data-driven community consensus.
          </p>

          <section className="mb-10">
             <h3 className="text-xs font-bold uppercase tracking-widest text-stone-400 mb-4">Trending Knowledge</h3>
             <div className="flex gap-2">
                <Tag label="Pest Control" active />
                <Tag label="B2B Market" />
                <Tag label="Drone Ops" />
             </div>
          </section>

          {/* Social Feed Section */}
          <section className="mb-10">
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-xs font-bold uppercase tracking-widest text-stone-400">Collaborator Feed</h3>
                <button className="text-[10px] font-bold text-agri-green uppercase underline italic">View All</button>
             </div>
             <div className="space-y-4">
                <FeedPost 
                  userId="farmer_jane"
                  name="Jane Doe"
                  location="Iowa, USA"
                  flag="🇺🇸"
                  content="Just deployed the sub-surface irrigation sensors. Seeing 15% reduction in water usage already. Highly recommend the Delta v3 sensors."
                  image="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&q=80&w=400"
                  onViewProfile={() => setSelectedPublicUserId('farmer_jane')}
                />
                <FeedPost 
                  userId="farmer_marco"
                  name="Marco Silva"
                  location="Mato Grosso, Brazil"
                  flag="🇧🇷"
                  content="Any advice on early signs of Soy Rust? Seeing some spotting near the creek bed."
                  onViewProfile={() => setSelectedPublicUserId('farmer_marco')}
                />
             </div>
          </section>

          <section className="mb-10 space-y-4">
             <h3 className="text-xs font-bold uppercase tracking-widest text-stone-400 mb-2">Protocol Contributors</h3>
             <div className="flex gap-2 items-center">
                <Avatar userId="u1" onClick={() => setSelectedPublicUserId('u1')} color="bg-green-200">JD</Avatar>
                <Avatar userId="u2" onClick={() => setSelectedPublicUserId('u2')} color="bg-amber-200">ML</Avatar>
                <Avatar userId="u3" onClick={() => setSelectedPublicUserId('u3')} color="bg-blue-200">AR</Avatar>
                <div className="w-8 h-8 rounded-full border-2 border-white bg-stone-100 flex items-center justify-center text-[10px] shadow-sm text-stone-400">+42</div>
                <div className="pl-4 flex items-center text-[11px] font-bold text-stone-400 italic tracking-tighter uppercase underline cursor-pointer">Member Directory</div>
             </div>
          </section>
       </div>

       <div className="fixed bottom-28 left-8 right-8 max-w-sm mx-auto z-30">
          <button className="w-full bg-green-900 text-white py-5 rounded-[24px] font-bold text-lg hover:bg-agri-green transition-all shadow-2xl shadow-agri-green/40 flex items-center justify-center gap-3">
            Broadcast to Network
          </button>
       </div>
    </div>
  );
}

function FeedPost({ userId, name, location, flag, content, image, onViewProfile }: { 
  userId: string, name: string, location: string, flag: string, content: string, image?: string, onViewProfile: () => void 
}) {
  return (
    <div className="bg-white p-5 rounded-[32px] border border-stone-100 shadow-sm">
       <div className="flex items-center gap-3 mb-4">
          <button onClick={onViewProfile} className="w-10 h-10 rounded-2xl bg-stone-100 flex items-center justify-center text-xs font-bold text-stone-400 hover:ring-2 hover:ring-agri-green/20 transition-all">
             {name.split(' ').map(n => n[0]).join('')}
          </button>
          <div>
             <button onClick={onViewProfile} className="text-sm font-bold text-stone-800 hover:text-agri-green transition-colors text-left block">
               {name} <span className="text-lg ml-1">{flag}</span>
             </button>
             <p className="text-[9px] font-bold text-stone-400 uppercase tracking-widest">{location}</p>
          </div>
       </div>
       <p className="text-xs text-stone-600 leading-relaxed mb-4">{content}</p>
       {image && (
         <div className="rounded-2xl overflow-hidden mb-2">
            <img src={image} className="w-full h-32 object-cover" alt="Post" />
         </div>
       )}
    </div>
  );
}

function Avatar({ userId, onClick, color, children }: { userId: string, onClick: () => void, color: string, children: React.ReactNode }) {
  return (
    <button 
      onClick={onClick}
      className={`w-10 h-10 rounded-full border-2 border-white ${color} flex items-center justify-center text-[10px] shadow-md hover:scale-110 transition-transform font-bold text-stone-700`}
    >
      {children}
    </button>
  );
}

function Tag({ label, active }: { label: string, active?: boolean }) {
  return (
    <span className={`px-5 py-2.5 rounded-2xl text-[10px] font-bold tracking-widest uppercase border transition-all cursor-pointer ${active ? 'bg-agri-green text-white border-agri-green shadow-lg shadow-agri-green/20' : 'bg-white text-stone-400 border-stone-100 opacity-60 hover:opacity-100'}`}>
      {label}
    </span>
  );
}
