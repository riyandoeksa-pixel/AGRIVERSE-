import React, { useState, useEffect, useCallback } from 'react';
import { Camera, MapPin, Award, Globe, Save, X, Maximize, Scissors } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import Cropper, { Area } from 'react-easy-crop';

// Helper to create crop image
const createImage = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', (error) => reject(error));
    image.setAttribute('crossOrigin', 'anonymous');
    image.src = url;
  });

async function getCroppedImg(imageSrc: string, pixelCrop: Area): Promise<string | null> {
  const image = await createImage(imageSrc);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) return null;

  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height
  );

  return canvas.toDataURL('image/jpeg', 0.8);
}

interface UserProfile {
  name: string;
  farmLocation: string;
  expertise: string[];
  profilePicture: string;
  nationality: string;
  privacy: 'public' | 'private';
  farmSize?: string;
  userId: string;
}

const EXPERTISE_OPTIONS = [
  'Hydroponics', 'Precision Irrigation', 'Soil Health', 'Drone Mapping', 
  'Organic Pest Control', 'Supply Chain', 'Livestock', 'Greenhouse Mgmt'
];

export default function ProfileModal({ userId, onClose, readOnly = false }: { userId: string, onClose: () => void, readOnly?: boolean }) {
  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    farmLocation: '',
    expertise: [],
    profilePicture: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
    nationality: 'US',
    privacy: 'public',
    farmSize: '',
    userId: userId
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Cropper states
  const [imageToCrop, setImageToCrop] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const onCropComplete = useCallback((_: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageToCrop(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
    // Reset input value so same file can be selected again
    if (e.target) e.target.value = '';
  };

  const applyCrop = async () => {
    if (imageToCrop && croppedAreaPixels) {
      const croppedImage = await getCroppedImg(imageToCrop, croppedAreaPixels);
      if (croppedImage) {
        setProfile(prev => ({ ...prev, profilePicture: croppedImage }));
      }
      setImageToCrop(null);
    }
  };

  const fetchProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      const docRef = doc(db, 'profiles', userId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setProfile(docSnap.data() as UserProfile);
      } else if (readOnly) {
         // Default mock for public profile if not found
         setProfile(prev => ({...prev, name: 'Anonymous Farmer'}));
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message);
      console.error("Error fetching profile:", message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [userId, readOnly]);

  const handleSave = async () => {
    if (readOnly) return;
    setSaving(true);
    try {
      await setDoc(doc(db, 'profiles', userId), profile);
      onClose();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `profiles/${userId}`);
    } finally {
      setSaving(false);
    }
  };

  const toggleExpertise = (skill: string) => {
    if (readOnly) return;
    setProfile(prev => ({
      ...prev,
      expertise: prev.expertise.includes(skill)
        ? prev.expertise.filter(s => s !== skill)
        : [...prev.expertise, skill]
    }));
  };

  const getFlag = (code: string) => {
    const flags: Record<string, string> = { 
      'ID': '🇮🇩', 'US': '🇺🇸', 'NL': '🇳🇱', 'JP': '🇯🇵', 
      'AU': '🇦🇺', 'BR': '🇧🇷', 'IN': '🇮🇳', 'FR': '🇫🇷', 
      'DE': '🇩🇪', 'CA': '🇨🇦', 'VN': '🇻🇳', 'TH': '🇹🇭',
      'GB': '🇬🇧', 'ES': '🇪🇸', 'IT': '🇮🇹', 'MX': '🇲🇽'
    };
    return flags[code] || '🌐';
  };

  if (loading) return null;

  if (error) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white w-full max-w-md rounded-[40px] shadow-2xl p-10 text-center space-y-6"
        >
          <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto">
            <X size={40} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-stone-800">Connection Issue</h3>
            <p className="text-sm text-stone-400 mt-2">
              We couldn't reach the AgriVerse network. Please check your connection and try again.
            </p>
            {error.includes('offline') && (
              <p className="text-[10px] text-red-400 mt-2 font-mono uppercase tracking-widest bg-red-50 py-2 rounded-lg">
                Device Offline
              </p>
            )}
          </div>
          <div className="flex gap-3">
            <button 
              onClick={onClose}
              className="flex-1 py-4 px-6 rounded-2xl bg-stone-100 text-stone-600 font-bold hover:bg-stone-200 transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={fetchProfile}
              className="flex-1 py-4 px-6 rounded-2xl bg-agri-green text-white font-bold shadow-lg shadow-agri-green/20 hover:scale-[1.02] active:scale-95 transition-all"
            >
              Retry Sync
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const isPrivate = readOnly && profile.privacy === 'private';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white w-full max-w-md rounded-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="p-8 pb-4 flex justify-between items-center bg-stone-50 border-b border-stone-100">
           <h2 className="text-2xl font-serif font-bold text-agri-green">{readOnly ? 'Farmer Identity' : 'Farmer Profile'}</h2>
           <button onClick={onClose} className="p-2 hover:bg-white rounded-full transition-colors text-stone-400">
             <X size={24} />
           </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 pt-6 space-y-6">
          {/* Avatar & Basic Info */}
          <div className="flex items-center gap-6">
            <div className="relative group">
              <img 
                src={isPrivate ? 'https://images.unsplash.com/photo-1614850523296-d8c1af93d400?auto=format&fit=crop&q=80&w=200' : profile.profilePicture} 
                className="w-24 h-24 rounded-3xl object-cover border-4 border-white shadow-xl grayscale-[0.5]"
                alt="Avatar"
              />
              {!readOnly && (
                <>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    className="hidden" 
                    accept="image/*"
                  />
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute -bottom-2 -right-2 bg-agri-green text-white p-2 rounded-xl shadow-lg group-hover:scale-110 transition-transform"
                  >
                    <Camera size={14} />
                  </button>
                </>
              )}
            </div>
            <div className="flex-1">
                <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1 block">
                  {readOnly ? 'Farmer Identity' : 'Full Name'}
                </label>
                {readOnly ? (
                  <div>
                    <p className="text-xl font-bold text-stone-800 flex items-center gap-2">
                      {isPrivate ? 'Private Explorer' : profile.name} <span className="text-2xl">{getFlag(profile.nationality)}</span>
                    </p>
                    {isPrivate ? (
                      <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mt-1 italic">
                        Profile is private
                      </p>
                    ) : (
                      <div className="flex items-center gap-1.5 mt-1">
                        <div className={`w-2 h-2 rounded-full ${
                          userId.includes('farmer') ? 'bg-agri-green animate-pulse' : 
                          userId.includes('pending') ? 'bg-agri-accent' :
                          'bg-stone-300'
                        }`}></div>
                        <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">
                          {userId.includes('farmer') ? 'Connected' : 
                          userId.includes('pending') ? 'Pending' :
                          'Not Connected'}
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="relative">
                    <input 
                      value={profile.name}
                      onChange={e => setProfile({...profile, name: e.target.value})}
                      className="w-full bg-stone-50 p-3 pl-12 rounded-2xl border border-transparent focus:border-agri-green/20 outline-none font-bold text-stone-800 transition-all font-serif"
                      placeholder="Farmer Name"
                    />
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl">
                      {getFlag(profile.nationality)}
                    </span>
                  </div>
                )}
            </div>
          </div>

          {isPrivate ? (
            <div className="bg-stone-50 p-6 rounded-[32px] text-center border border-stone-100">
               <Globe size={24} className="mx-auto text-stone-300 mb-2" />
               <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest leading-relaxed">
                 Detailed metrics are hidden by the explorer. 
                 <br />
                 <button className="text-agri-green underline mt-1">Request Connection</button>
               </p>
            </div>
          ) : (
            <>
              {/* Identity Preview Card */}
              {!readOnly && (
                <div className="bg-gradient-to-br from-agri-green/5 to-agri-accent/5 p-6 rounded-[32px] border border-agri-green/10 mb-8">
                  <label className="text-[10px] font-bold text-agri-green uppercase tracking-widest mb-4 block italic">Hub Card Preview</label>
                  <div className="bg-white p-5 rounded-3xl shadow-sm border border-stone-100 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-stone-100 overflow-hidden shrink-0 shadow-inner">
                      <img src={profile.profilePicture} className="w-full h-full object-cover" alt="Preview" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-stone-800">{profile.name || 'Your Name'}</span>
                        <span className="text-lg">{getFlag(profile.nationality)}</span>
                      </div>
                      <p className="text-[9px] font-bold text-stone-400 uppercase tracking-widest">{profile.farmLocation || 'Location unknown'}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                 <div>
                   <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1 block flex items-center gap-1">
                     <MapPin size={10} /> Location
                   </label>
                   {readOnly ? (
                     <p className="font-bold text-stone-700 text-sm bg-stone-50 p-3 rounded-2xl">{profile.farmLocation || 'Earth'}</p>
                   ) : (
                     <input 
                       value={profile.farmLocation}
                       onChange={e => setProfile({...profile, farmLocation: e.target.value})}
                       className="w-full bg-stone-50 p-3 rounded-2xl border border-transparent focus:border-agri-green/20 outline-none font-bold text-stone-800 text-sm"
                       placeholder="Sidoarjo, East Java"
                     />
                   )}
                 </div>
                 <div>
                   <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1 block flex items-center gap-1">
                     <Globe size={10} /> Nationality
                   </label>
                   {readOnly ? (
                     <p className="font-bold text-stone-700 text-sm bg-stone-50 p-3 rounded-2xl flex items-center gap-2">
                       {getFlag(profile.nationality)} {profile.nationality}
                     </p>
                   ) : (
                     <div className="relative">
                       <select 
                         value={profile.nationality}
                         onChange={e => setProfile({...profile, nationality: e.target.value})}
                         className="w-full bg-stone-50 p-3 rounded-2xl border border-transparent focus:border-agri-green/20 outline-none font-bold text-stone-800 text-sm appearance-none cursor-pointer"
                       >
                         <option value="ID">🇮🇩 Indonesia</option>
                         <option value="US">🇺🇸 USA</option>
                         <option value="NL">🇳🇱 Netherlands</option>
                         <option value="JP">🇯🇵 Japan</option>
                         <option value="AU">🇦🇺 Australia</option>
                         <option value="BR">🇧🇷 Brazil</option>
                         <option value="IN">🇮🇳 India</option>
                         <option value="FR">🇫🇷 France</option>
                         <option value="DE">🇩🇪 Germany</option>
                         <option value="CA">🇨🇦 Canada</option>
                         <option value="VN">🇻🇳 Vietnam</option>
                         <option value="TH">🇹🇭 Thailand</option>
                         <option value="GB">🇬🇧 UK</option>
                         <option value="MX">🇲🇽 Mexico</option>
                         <option value="IT">🇮🇹 Italy</option>
                         <option value="ES">🇪🇸 Spain</option>
                       </select>
                       <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-stone-400">
                         <Globe size={14} />
                       </div>
                     </div>
                   )}
                 </div>
              </div>

              <div>
                 <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1 block flex items-center gap-1">
                   <Maximize size={10} /> Farm Size
                 </label>
                 {readOnly ? (
                   <p className="font-bold text-stone-700 text-sm bg-stone-50 p-3 rounded-2xl">{profile.farmSize || 'Not specified'}</p>
                 ) : (
                   <div className="flex gap-2">
                     <input 
                       type="number"
                       step="0.1"
                       value={profile.farmSize?.split(' ')[0] || ''}
                       onChange={e => {
                         const parts = (profile.farmSize || '').split(' ');
                         const unit = parts.length > 1 ? parts[1] : 'Hectares';
                         setProfile({...profile, farmSize: `${e.target.value} ${unit}`.trim()});
                       }}
                       className="flex-1 bg-stone-50 p-3 rounded-2xl border border-transparent focus:border-agri-green/20 outline-none font-bold text-stone-800 text-sm"
                       placeholder="e.g. 10"
                     />
                     <select 
                       value={(profile.farmSize || '').split(' ')[1] || 'Hectares'}
                       onChange={e => {
                         const val = (profile.farmSize || '').split(' ')[0] || '';
                         setProfile({...profile, farmSize: `${val} ${e.target.value}`.trim()});
                       }}
                       className="w-32 bg-stone-50 p-3 rounded-2xl border border-transparent focus:border-agri-green/20 outline-none font-bold text-stone-800 text-sm appearance-none cursor-pointer"
                     >
                       <option value="Hectares">Hectares</option>
                       <option value="Acres">Acres</option>
                       <option value="Sqm">Sqm</option>
                     </select>
                   </div>
                 )}
              </div>

              {/* Expertise */}
              <div>
                 <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-3 block flex items-center gap-1">
                   <Award size={10} /> Expertise
                 </label>
                 <div className="flex flex-wrap gap-2">
                    {readOnly ? (
                      profile.expertise.length > 0 ? (
                        profile.expertise.map(skill => (
                          <span key={skill} className="px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-tighter bg-agri-accent/20 text-agri-green border border-agri-accent/30">
                            {skill}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-stone-400 italic">No expertise listed.</span>
                      )
                    ) : (
                      EXPERTISE_OPTIONS.map(option => (
                        <button
                          key={option}
                          onClick={() => toggleExpertise(option)}
                          className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-tighter transition-all border ${
                            profile.expertise.includes(option)
                              ? 'bg-agri-green text-white border-agri-green shadow-md shadow-agri-green/20'
                              : 'bg-stone-50 text-stone-400 border-stone-100 hover:border-stone-200'
                          }`}
                        >
                          {option}
                        </button>
                      ))
                    )}
                 </div>
              </div>
            </>
          )}

          {!readOnly && (
            <div className="bg-stone-50 p-4 rounded-3xl border border-stone-100">
               <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-3 block">Privacy Settings</label>
               <div className="flex gap-2">
                 {(['public', 'private'] as const).map(p => (
                   <button
                     key={p}
                     onClick={() => setProfile({...profile, privacy: p})}
                     className={`flex-1 py-3 rounded-xl text-xs font-bold capitalize transition-all ${
                       profile.privacy === p 
                         ? 'bg-white text-agri-green shadow-sm border border-stone-100' 
                         : 'text-stone-400 hover:text-stone-600'
                     }`}
                   >
                     {p === 'public' ? 'Public (Visible to All)' : 'Network Only'}
                   </button>
                 ))}
               </div>
            </div>
          )}
        </div>

        {!readOnly && (
          <div className="p-8 pt-4 bg-stone-50 border-t border-stone-100">
             <button 
               onClick={handleSave}
               disabled={saving || !profile.name}
               className="w-full bg-agri-green text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
             >
               {saving ? 'Syncing...' : <><Save size={18} /> Update Profile</>}
             </button>
          </div>
        )}
      </motion.div>

      <AnimatePresence>
        {imageToCrop && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-stone-900 flex flex-col"
          >
            <div className="p-6 flex justify-between items-center bg-stone-900 border-b border-stone-800">
              <h3 className="text-white font-bold flex items-center gap-2">
                <Scissors size={20} className="text-agri-accent" />
                Adjust Your Photo
              </h3>
              <button 
                onClick={() => setImageToCrop(null)} 
                className="p-2 hover:bg-stone-800 rounded-full transition-colors text-stone-400 hover:text-white"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="flex-1 relative bg-black">
              <Cropper
                image={imageToCrop}
                crop={crop}
                zoom={zoom}
                aspect={1}
                onCropChange={setCrop}
                onCropComplete={onCropComplete}
                onZoomChange={setZoom}
              />
            </div>

            <div className="p-8 bg-stone-900 border-t border-stone-800 space-y-6">
              <div className="flex flex-col gap-2 max-w-md mx-auto">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold text-stone-500 uppercase tracking-widest">Zoom Level</span>
                  <span className="text-xs font-mono text-agri-green">{zoom.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  value={zoom}
                  min={1}
                  max={3}
                  step={0.1}
                  aria-labelledby="Zoom"
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full h-1.5 bg-stone-800 rounded-lg appearance-none cursor-pointer accent-agri-green"
                />
              </div>
              <div className="flex gap-4 max-w-md mx-auto">
                <button
                  onClick={() => setImageToCrop(null)}
                  className="flex-1 bg-stone-800 text-stone-400 py-4 rounded-2xl font-bold hover:bg-stone-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={applyCrop}
                  className="flex-[2] bg-agri-green text-white py-4 rounded-2xl font-bold shadow-xl shadow-agri-green/20 hover:scale-[1.02] active:scale-95 transition-all"
                >
                  Finalize Crop
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
