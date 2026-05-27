import React, { useState, useEffect } from 'react';
import { 
  User, 
  MapPin, 
  Layers, 
  Sprout, 
  Radio, 
  ChevronRight, 
  Bell, 
  Globe, 
  Moon, 
  ShieldCheck, 
  HelpCircle, 
  LogOut,
  Settings2,
  Mail,
  Loader2
} from 'lucide-react';
import { motion } from 'motion/react';
import { useNotifications } from '../hooks/useNotifications';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { SECTORS } from '../constants';
import { UserProfileData } from '../types';

interface UserProfileProps {
  onLogout: () => void;
}

export default function UserProfile({ onLogout }: UserProfileProps) {
  const { permission, requestPermission } = useNotifications();
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function fetchProfile() {
      if (!auth.currentUser) return;
      try {
        const docRef = doc(db, 'profiles', auth.currentUser.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProfile({ ...docSnap.data(), uid: auth.currentUser.uid } as UserProfileData);
        } else {
          // Initialize profile if not exists
          const initialProfile: any = {
            name: auth.currentUser.displayName || 'Farmer',
            userId: auth.currentUser.uid,
            privacy: 'private',
            farmLocation: 'Not set',
            farmSize: '0 Hectares',
            primaryCrop: 'Not set',
            preferredSectorId: SECTORS[0].id
          };
          await setDoc(docRef, initialProfile);
          setProfile({ ...initialProfile, uid: auth.currentUser.uid });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `profiles/${auth.currentUser?.uid}`);
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, []);

  const handleSectorChange = async (sectorId: string) => {
    if (!auth.currentUser || !profile) return;
    setSaving(true);
    try {
      const docRef = doc(db, 'profiles', auth.currentUser.uid);
      await updateDoc(docRef, { preferredSectorId: sectorId });
      setProfile({ ...profile, preferredSectorId: sectorId });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `profiles/${auth.currentUser.uid}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-20 gap-4 opacity-50">
        <Loader2 className="animate-spin text-primary" size={48} />
        <p className="label-caps text-xs">Loading profile settings...</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-12">
      {/* Left Column: Profile & Farm Info */}
      <div className="md:col-span-8 space-y-8">
        
        {/* User Card */}
        <motion.section 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="agri-card flex flex-col sm:flex-row gap-6 items-center sm:items-start relative overflow-hidden group shadow-lg"
        >
          <div className="absolute top-0 left-0 w-2 h-full bg-primary group-hover:w-3 transition-all"></div>
          <div className="w-28 h-28 rounded-3xl overflow-hidden border-4 border-white shrink-0 shadow-xl group-hover:rotate-2 transition-transform">
            <img 
              src={auth.currentUser?.photoURL || "https://images.unsplash.com/photo-1542435503-956c469947f6?auto=format&fit=crop&q=80&w=300"} 
              alt="Profile" 
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1 text-center sm:text-left">
            <h1 className="headline-lg text-on-surface mb-1">{profile?.displayName || 'Farmer'}</h1>
            <p className="body-md text-on-surface-variant flex items-center justify-center sm:justify-start gap-2 italic">
              <MapPin size={16} /> {profile?.farmName || 'Midwest Agritech Co-op'}
            </p>
            <div className="flex flex-wrap gap-2 mt-4 justify-center sm:justify-start">
              <span className="px-4 py-1 bg-primary-fixed text-on-primary-fixed label-caps text-[10px] rounded-full">Premium Plan</span>
              <span className="px-4 py-1 bg-surface-container text-on-surface-variant label-caps text-[10px] rounded-full border border-outline-variant">Verified Partner</span>
            </div>
          </div>
          <button className="bg-surface text-on-surface border border-outline px-6 py-2.5 rounded-xl label-caps text-[10px] hover:bg-surface-container transition-all active:scale-95">
            Edit Profile
          </button>
        </motion.section>

        {/* Farm Profile Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="agri-card group hover:bg-primary/5 transition-colors">
            <div className="flex items-center gap-3 mb-4">
              <Layers className="text-on-surface-variant group-hover:text-primary transition-colors" size={20} />
              <h2 className="label-caps text-on-surface-variant">Total Area</h2>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="data-display text-on-surface">{profile?.totalArea || '1,240'}</span>
              <span className="body-md text-on-surface-variant">Acres</span>
            </div>
          </div>
          <div className="agri-card group hover:bg-primary/5 transition-colors">
            <div className="flex items-center gap-3 mb-4">
              <Sprout className="text-on-surface-variant group-hover:text-primary transition-colors" size={20} />
              <h2 className="label-caps text-on-surface-variant">Primary Crop</h2>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="headline-md text-on-surface">{profile?.primaryCrop || 'Soybeans'}</span>
              <span className="body-md text-on-surface-variant text-sm font-medium">Non-GMO</span>
            </div>
          </div>
          
          <div className="agri-card sm:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Radio className="text-primary animate-pulse" size={20} />
                <h2 className="label-caps text-on-surface-variant">Active Hardware</h2>
              </div>
              <button className="text-primary label-sm uppercase flex items-center gap-1 hover:underline">
                Manage All <ChevronRight size={14} />
              </button>
            </div>
            <div className="divide-y divide-surface-container-highest">
              <HardwareItem label="Soil Moisture Probes" count={12} status="Active" />
              <HardwareItem label="Weather Stations" count={3} status="Active" />
              <HardwareItem label="Irrigation Controllers" count={8} status="Active" />
            </div>
          </div>
        </section>
      </div>

      {/* Right Column: Settings */}
      <div className="md:col-span-4 flex flex-col gap-8">
        <section className="agri-card !p-0 overflow-hidden shadow-md">
          <div className="p-4 px-6 border-b border-outline-variant bg-surface/50 flex justify-between items-center">
            <h2 className="headline-sm text-on-surface text-lg">App Settings</h2>
            <Settings2 size={18} className="text-on-surface-variant" />
          </div>
          <div className="flex flex-col">
            <SettingToggle 
              icon={<Bell size={20} />} 
              label="Push Notifications" 
              desc="Alerts for critical metrics" 
              checked={permission === 'granted'}
              onChange={requestPermission}
            />
            
            <div className="p-6 border-b border-surface-container-highest hover:bg-surface-container-low transition-colors">
              <div className="flex items-center gap-4 mb-4">
                <div className="text-on-surface-variant"><MapPin size={20} /></div>
                <div className="flex flex-col">
                  <span className="body-lg font-bold text-on-surface">Monitoring Location</span>
                  <span className="body-md text-[13px] text-on-surface-variant font-medium">Default real-time data source</span>
                </div>
              </div>
              <div className="space-y-4">
                {['Singapore', 'Indonesia', 'USA'].map(region => (
                  <div key={region} className="space-y-2">
                    <p className="label-caps text-[9px] text-stone-400 font-black tracking-widest pl-1">{region.toUpperCase()}</p>
                    <div className="grid grid-cols-1 gap-2">
                      {SECTORS.filter(s => s.region === region).map(sector => (
                        <button 
                          key={sector.id}
                          disabled={saving}
                          onClick={() => handleSectorChange(sector.id)}
                          className={`flex items-center justify-between p-3 rounded-xl border transition-all text-left ${
                            profile?.preferredSectorId === sector.id 
                              ? 'bg-primary border-primary text-white shadow-md' 
                              : 'bg-white border-outline-variant text-on-surface hover:border-primary/50'
                          }`}
                        >
                          <div>
                            <p className={`text-xs font-black ${profile?.preferredSectorId === sector.id ? 'text-white' : 'text-on-surface'}`}>{sector.name}</p>
                            <p className={`text-[10px] ${profile?.preferredSectorId === sector.id ? 'text-white/70' : 'text-stone-400'}`}>{sector.id}</p>
                          </div>
                          {profile?.preferredSectorId === sector.id && <ShieldCheck size={16} />}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <SettingSelect 
              icon={<Globe size={20} />} 
              label="Language" 
              desc="Regional formatting" 
              value="English (US)" 
            />
            <SettingToggle 
              icon={<Moon size={20} />} 
              label="Dark Mode" 
              desc="Reduce glare in field" 
            />
            <SettingLink icon={<ShieldCheck size={20} />} label="Privacy Policy" />
            <SettingLink icon={<HelpCircle size={20} />} label="Support Center" />
          </div>
        </section>

        {/* Logout */}
        <button 
          onClick={onLogout}
          className="w-full bg-surface border border-error/30 text-error hover:bg-error-container hover:text-on-error-container transition-all duration-300 py-4 rounded-2xl label-caps shadow-sm flex items-center justify-center gap-3 font-black active:scale-95"
        >
          <LogOut size={20} />
          Sign Out
        </button>
      </div>
    </div>
  );
}

function HardwareItem({ label, count, status }: any) {
  return (
    <div className="flex justify-between items-center py-4 group cursor-pointer hover:px-2 transition-all">
      <span className="body-md font-bold text-on-surface">{label}</span>
      <div className="flex items-center gap-3">
        <span className="body-md text-on-surface-variant text-sm font-medium">{count} Active</span>
        <ChevronRight size={16} className="text-outline-variant group-hover:text-primary transition-colors" />
      </div>
    </div>
  );
}

function SettingToggle({ icon, label, desc, checked = false, onChange }: any) {
  const [active, setActive] = React.useState(checked);

  React.useEffect(() => {
    setActive(checked);
  }, [checked]);

  const handleToggle = async () => {
    if (onChange) {
      const result = await onChange();
      if (result !== undefined) setActive(result);
    } else {
      setActive(!active);
    }
  };

  return (
    <div className="p-6 flex items-center justify-between border-b border-surface-container-highest hover:bg-surface-container-low transition-colors">
      <div className="flex items-center gap-4">
        <div className="text-on-surface-variant">{icon}</div>
        <div className="flex flex-col">
          <span className="body-lg font-bold text-on-surface">{label}</span>
          <span className="body-md text-[13px] text-on-surface-variant font-medium">{desc}</span>
        </div>
      </div>
      <button 
        onClick={handleToggle}
        className={`w-12 h-6 rounded-full transition-all relative ${active ? 'bg-primary' : 'bg-surface-container-highest'}`}
      >
        <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform shadow-sm ${active ? 'translate-x-6' : 'translate-x-0'}`} />
      </button>
    </div>
  );
}

function SettingSelect({ icon, label, desc, value }: any) {
  return (
    <div className="p-6 flex items-center justify-between border-b border-surface-container-highest hover:bg-surface-container-low transition-colors">
      <div className="flex items-center gap-4">
        <div className="text-on-surface-variant">{icon}</div>
        <div className="flex flex-col">
          <span className="body-lg font-bold text-on-surface">{label}</span>
          <span className="body-md text-[13px] text-on-surface-variant font-medium">{desc}</span>
        </div>
      </div>
      <div className="text-sm font-black text-primary bg-primary/5 px-3 py-1 rounded-lg border border-primary/10">
        {value}
      </div>
    </div>
  );
}

function SettingLink({ icon, label }: any) {
  return (
    <a href="#" className="p-6 flex items-center justify-between hover:bg-surface-container-low transition-colors group">
      <div className="flex items-center gap-4">
        <div className="text-on-surface-variant group-hover:text-primary transition-colors">{icon}</div>
        <span className="body-lg font-bold text-on-surface">{label}</span>
      </div>
      <ChevronRight size={18} className="text-on-surface-variant group-hover:translate-x-1 transition-transform" />
    </a>
  );
}
