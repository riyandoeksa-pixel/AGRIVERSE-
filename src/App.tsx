import React, { useState, useEffect } from 'react';
import { Home as HomeIcon, Activity, Bot, ShoppingBag, BarChart3, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { View } from './types';
import Dashboard from './components/Home';
import Monitoring from './components/Monitoring';
import AIAssistant from './components/AIAssistant';
import Marketplace from './components/Marketplace';
import Statistics from './components/Statistics';
import Community from './components/Community';
import Auth from './components/Auth';
import SplashScreen from './components/SplashScreen';
import { auth } from './lib/firebase';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';

export default function App() {
  const [activeView, setActiveView] = useState<View>('home');
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    const splashTimer = setTimeout(() => {
      setShowSplash(false);
    }, 3500);

    return () => {
      unsubscribe();
      clearTimeout(splashTimer);
    };
  }, []);

  const handleLogout = () => signOut(auth);

  if (showSplash) {
    return <SplashScreen />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  const renderView = () => {
    switch (activeView) {
      case 'home': return <Dashboard onNavigate={setActiveView} />;
      case 'monitoring': return <Monitoring />;
      case 'ai': return <AIAssistant />;
      case 'marketplace': return <Marketplace />;
      case 'stats': return <Statistics />;
      case 'community': return <Community onBack={() => setActiveView('home')} />;
      default: return <Dashboard onNavigate={setActiveView} />;
    }
  };

  return (
    <div className="relative min-h-screen bg-surface flex flex-col max-w-md mx-auto overflow-hidden shadow-2xl border-x border-surface-variant/30">
      {/* Header with Logout */}
      <div className="absolute top-6 right-6 z-50">
        <button 
          onClick={handleLogout}
          className="w-10 h-10 rounded-2xl bg-white/70 backdrop-blur-md flex items-center justify-center text-on-surface-variant hover:text-error transition-colors shadow-sm"
        >
          <LogOut size={18} />
        </button>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto glass flex justify-around items-center px-6 py-4 rounded-t-[40px] shadow-2xl z-50">
        <NavButton active={activeView === 'home'} onClick={() => setActiveView('home')} icon={<HomeIcon size={22} />} />
        <NavButton active={activeView === 'monitoring'} onClick={() => setActiveView('monitoring')} icon={<Activity size={22} />} />
        <div className="relative">
           <NavButton active={activeView === 'ai'} onClick={() => setActiveView('ai')} icon={<Bot size={22} />} />
           <span className="absolute -top-1 -right-1 flex h-4 w-4">
             <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
             <span className="relative inline-flex rounded-full h-4 w-4 bg-primary text-[9px] items-center justify-center text-white font-bold font-manrope">3</span>
           </span>
        </div>
        <NavButton active={activeView === 'marketplace'} onClick={() => setActiveView('marketplace')} icon={<ShoppingBag size={22} />} />
        <NavButton active={activeView === 'stats'} onClick={() => setActiveView('stats')} icon={<BarChart3 size={22} />} />
      </nav>
    </div>
  );
}

function NavButton({ active, onClick, icon }: { active: boolean; onClick: () => void; icon: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`p-3 rounded-2xl transition-all duration-300 ${active ? 'bg-primary text-white scale-110 shadow-lg' : 'text-on-surface-variant hover:text-primary hover:bg-surface-variant/20'}`}
    >
      {icon}
    </button>
  );
}
