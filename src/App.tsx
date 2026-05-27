import React, { useState, useEffect } from 'react';
import { Home as HomeIcon, LayoutDashboard, BrainCircuit, Users, User, Menu, Bell, Activity, Search, ClipboardList, ShoppingCart, ScanLine } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { View } from './types';
import Dashboard from './components/Home';
import Monitoring from './components/Monitoring';
import AIAssistant from './components/AIAssistant';
import Marketplace from './components/Marketplace';
import Statistics from './components/Statistics';
import Community from './components/Community';
import UserProfile from './components/UserProfile';
import Tasks from './components/Tasks';
import CropRotationPlanner from './components/CropRotationPlanner';
import Auth from './components/Auth';
import SplashScreen from './components/SplashScreen';
import PlantScanner from './components/PlantScanner';
import NotificationTray, { Notification } from './components/NotificationTray';
import { ErrorBoundary } from './components/ErrorBoundary';
import { auth } from './lib/firebase';
import { onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';

const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: '1',
    title: 'Severe Thunderstorm Warning',
    body: 'Heavy rainfall and strong winds expected in your area starting at 4:00 PM. Secure loose equipment.',
    type: 'weather',
    time: '5m ago',
    read: false,
  },
  {
    id: '2',
    title: 'Corn Prices Up +2.4%',
    body: 'Local commodity markets show an increase in organic corn prices. Consider listing your harvest soon.',
    type: 'market',
    time: '30m ago',
    read: false,
  },
  {
    id: '3',
    title: 'New Grant Realased for IoT Sensors',
    body: 'Global agricultural fund announces a 50% subsidy for small farmers purchasing IoT weather sensors.',
    type: 'news',
    time: '1h ago',
    read: false,
  },
  {
    id: '4',
    title: 'Irrigation Alert: Sector 4',
    body: 'Soil moisture critical (12%). Pump override recommended.',
    type: 'alert',
    time: '2h ago',
    read: true,
  },
  {
    id: '5',
    title: 'Pest Risk Elevated',
    body: 'Conditions favor aphid spread in Sector 2 today. Recommend preventive spray.',
    type: 'pest',
    time: '4h ago',
    read: true,
  }
];

export default function App() {
  const [activeView, setActiveView] = useState<View>('home');
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSplash, setShowSplash] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);
  const [isTrayOpen, setIsTrayOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    const splashTimer = setTimeout(() => {
      setShowSplash(false);
    }, 2500);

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
      case 'stats': return <Statistics onNavigate={setActiveView} />;
      case 'tasks': return <Tasks />;
      case 'rotation': return <CropRotationPlanner />;
      case 'scanner': return <PlantScanner />;
      case 'community': return <Community onBack={() => setActiveView('home')} />;
      case 'profile': return <UserProfile onLogout={handleLogout} />;
      default: return <Dashboard onNavigate={setActiveView} />;
    }
  };

  return (
    <div className="h-[100dvh] w-full bg-surface flex flex-col font-sans selection:bg-primary/10 overflow-hidden relative">
      {/* TopAppBar */}
      <header className="flex-shrink-0 flex justify-between items-center w-full px-4 h-16 z-40 bg-white border-b border-stone-200">
        <div className="flex items-center gap-2">
          <button className="text-primary p-2 transition-colors hover:bg-surface-container rounded-lg">
            <Menu size={24} />
          </button>
          <div className="hidden md:flex items-center gap-3 ml-4 bg-surface-container px-3 py-1.5 rounded-full border border-outline-variant/30">
            <Search size={18} className="text-on-surface-variant" />
            <input 
              type="text" 
              placeholder="Search sensors, crops..." 
              className="bg-transparent border-none focus:ring-0 text-sm w-48 font-medium outline-none"
            />
          </div>
        </div>
        
        <h1 className="font-black text-xl text-primary tracking-[0.2em] uppercase flex items-center gap-2 absolute left-1/2 -translate-x-1/2">
          AGRIVERSE
        </h1>

        <div className="flex items-center gap-1">
          <button 
            onClick={() => setIsTrayOpen(true)}
            className="text-primary p-2 relative transition-colors hover:bg-surface-container rounded-full group"
          >
            <Bell size={22} className="group-hover:rotate-12 transition-transform" />
            {notifications.some(n => !n.read) && (
              <span className="absolute top-2.5 right-2 w-2.5 h-2.5 bg-error rounded-full border-2 border-white animate-pulse"></span>
            )}
          </button>
          <div className="h-8 w-[1px] bg-outline-variant/50 mx-2 hidden sm:block"></div>
          <button 
            onClick={() => setActiveView('profile')}
            className="flex items-center gap-2 p-1.5 rounded-full hover:bg-surface-container transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center text-on-primary-container font-black text-xs">
              {user.email?.[0].toUpperCase() || 'U'}
            </div>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden pt-4 pb-24 relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="w-full max-w-7xl mx-auto px-4"
          >
            <ErrorBoundary>
              {renderView()}
            </ErrorBoundary>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* FAB AI Assistant */}
      <motion.button 
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setActiveView('ai')}
        className="absolute bottom-[80px] right-6 bg-primary text-on-primary w-14 h-14 rounded-2xl flex items-center justify-center shadow-[0_8px_30px_rgba(1,45,29,0.3)] z-[90] hover:bg-primary-container transition-all group"
      >
        <BrainCircuit size={28} className="group-hover:rotate-12 transition-transform" />
      </motion.button>

      {/* Navigation (Bottom Bar) */}
      <nav className="flex-shrink-0 w-full z-[100] flex justify-between items-center px-2 py-2 sm:py-3 bg-white/95 backdrop-blur-xl border-t border-stone-200 shadow-[0_-4px_25px_rgba(0,0,0,0.05)] sm:px-12 pb-[max(0.5rem,env(safe-area-inset-bottom))] overflow-x-auto no-scrollbar">
        <NavItem active={activeView === 'home'} onClick={() => setActiveView('home')} icon={<HomeIcon size={22} />} label="Home" />
        <NavItem active={activeView === 'monitoring'} onClick={() => setActiveView('monitoring')} icon={<Activity size={22} />} label="Climate" />
        <NavItem active={activeView === 'stats'} onClick={() => setActiveView('stats')} icon={<LayoutDashboard size={22} />} label="Stats" />
        <NavItem active={activeView === 'scanner'} onClick={() => setActiveView('scanner')} icon={<ScanLine size={22} />} label="Scan" />
        <NavItem active={activeView === 'community'} onClick={() => setActiveView('community')} icon={<Users size={22} />} label="Social" />
        <NavItem active={activeView === 'marketplace'} onClick={() => setActiveView('marketplace')} icon={<ShoppingCart size={22} />} label="Market" />
      </nav>

      <NotificationTray 
        notifications={notifications}
        isOpen={isTrayOpen}
        onClose={() => setIsTrayOpen(false)}
        onMarkAsRead={(id) => {
          setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
        }}
      />
    </div>
  );
}

function NavItem({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center transition-all px-4 py-1.5 rounded-2xl relative ${
        active 
          ? 'text-primary' 
          : 'text-stone-400 hover:text-primary hover:bg-surface-container'
      }`}
    >
      {active && (
        <motion.div 
          layoutId="activeNav"
          className="absolute inset-0 bg-primary/5 rounded-2xl -z-10"
          transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
        />
      )}
      <div className={`${active ? 'scale-110 -translate-y-0.5' : 'scale-100'} transition-all duration-300`}>
        {icon}
      </div>
      <span className={`text-[10px] font-bold tracking-tight mt-1 transition-all ${active ? 'opacity-100' : 'opacity-70'}`}>
        {label}
      </span>
    </button>
  );
}
