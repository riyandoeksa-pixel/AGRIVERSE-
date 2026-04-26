import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { View } from '../types';
import { useState } from 'react';
import { Sprout, Thermometer, Droplets, FlaskConical, Play, CheckCircle2, History, TrendingUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from '@google/genai';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const data = [
  { name: 'Jan', value: 40 },
  { name: 'Feb', value: 30 },
  { name: 'Mar', value: 80 },
  { name: 'Apr', value: 65 },
  { name: 'May', value: 50 },
  { name: 'Jun', value: 90 },
  { name: 'Jul', value: 75 },
];

export default function Statistics() {
  const [cropType, setCropType] = useState('Corn');
  const [soilPh, setSoilPh] = useState(6.5);
  const [humidity, setHumidity] = useState(70);
  const [temp, setTemp] = useState(25);
  const [prediction, setPrediction] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handlePredict = async () => {
    setLoading(true);
    setPrediction(null);
    try {
      const result = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `You are an expert agricultural data scientist. Predict the potential crop yield and provide optimization tips for ${cropType}. 
        Current Metrics:
        - Soil pH: ${soilPh}
        - Ambient Humidity: ${humidity}%
        - Temperature: ${temp}°C
        Provide a concise prediction (expected yield in tons/hectare) and 3 short actionable tips to improve it.`
      });
      
      const aiText = result.text || 'No prediction available.';
      setPrediction(aiText);

      // Save to Firestore
      await addDoc(collection(db, 'predictions'), {
        cropType,
        metrics: { soilPh, humidity, temperature: temp },
        prediction: aiText,
        timestamp: serverTimestamp(),
        userId: 'current_user' // Placeholder
      });

    } catch (error) {
      console.error("Yield Prediction Error:", error);
      setPrediction("Failed to generate prediction. Please check your inputs and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-stone-bg min-h-screen flex flex-col">
       <header className="px-8 h-16 border-b border-stone-200 bg-white flex items-center justify-between shrink-0">
          <h1 className="text-xl font-bold font-serif text-agri-green italic">Yield Analytics</h1>
          <div className="flex gap-2">
            <span className="px-3 py-1 bg-green-800 text-white text-[9px] font-bold uppercase tracking-widest rounded-full shadow-sm">Soil Humus</span>
            <span className="px-3 py-1 bg-stone-100 text-stone-500 text-[9px] font-bold uppercase tracking-widest rounded-full border border-stone-200">Pests</span>
          </div>
       </header>

       <div className="flex flex-col lg:flex-row gap-8 p-8">
         <div className="flex-1 space-y-8">
            {/* Chart Section */}
            <div className="px-8 pt-10 pb-6 bg-white rounded-[48px] shadow-sm border border-stone-100">
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-2xl font-serif font-bold text-agri-green">Growth Vectors</h2>
                    <span className="text-[10px] text-stone-400 font-bold uppercase tracking-widest">Global Index 04</span>
                </div>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} margin={{ top: 0, right: 0, left: -40, bottom: 0 }}>
                      <XAxis 
                        dataKey="name" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#A8A29E', fontSize: 10, fontWeight: 700 }} 
                        dy={10}
                      />
                      <YAxis hide />
                      <Tooltip cursor={{ fill: '#F5F5F4' }} content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="bg-stone-800 text-white p-3 shadow-2xl rounded-2xl text-[10px] font-bold uppercase tracking-widest">
                                {payload[0].value}% Yield
                              </div>
                            );
                          }
                          return null;
                      }} />
                      <Bar dataKey="value" radius={[12, 12, 0, 0]} barSize={28}>
                        {data.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={index === 5 ? '#2D4C20' : index > 3 ? '#A3E635' : '#E7E5E4'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-between text-[8px] font-extrabold text-stone-400 pt-6 border-t border-stone-50 uppercase tracking-[0.2em] px-2 mt-4">
                    <span>Historical Stability Index</span>
                    <span className="text-green-600">+12% Relative Growth</span>
                </div>
            </div>

            {/* AI Yield Prediction Form */}
            <div className="bg-white rounded-[48px] p-10 border border-stone-100 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-agri-green/5 rounded-full -mr-16 -mt-16"></div>
                
                <div className="flex items-center gap-4 mb-8">
                   <div className="w-12 h-12 rounded-2xl bg-agri-accent/10 flex items-center justify-center">
                      <TrendingUp size={20} className="text-agri-green" />
                   </div>
                   <div>
                      <h3 className="text-2xl font-serif font-bold text-agri-green">Yield Predictor</h3>
                      <p className="text-[10px] text-stone-400 font-bold uppercase tracking-widest">AI AI Integrated Forecasting</p>
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                   <div className="space-y-2">
                      <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest flex items-center gap-2">
                        <Sprout size={12} /> Target Crop
                      </label>
                      <input 
                        type="text" 
                        value={cropType}
                        onChange={(e) => setCropType(e.target.value)}
                        className="w-full bg-stone-50 p-4 rounded-2xl border border-transparent focus:border-agri-green/20 outline-none text-sm font-bold text-stone-800"
                        placeholder="e.g. Corn"
                      />
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest flex items-center gap-2">
                        <FlaskConical size={12} /> Soil pH
                      </label>
                      <input 
                        type="number" 
                        step="0.1"
                        value={soilPh}
                        onChange={(e) => setSoilPh(Number(e.target.value))}
                        className="w-full bg-stone-50 p-4 rounded-2xl border border-transparent focus:border-agri-green/20 outline-none text-sm font-bold text-stone-800"
                      />
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest flex items-center gap-2">
                        <Droplets size={12} /> Humidity (%)
                      </label>
                      <input 
                        type="range" 
                        min="0" max="100"
                        value={humidity}
                        onChange={(e) => setHumidity(Number(e.target.value))}
                        className="w-full h-1.5 bg-stone-100 rounded-lg appearance-none cursor-pointer accent-agri-green"
                      />
                      <div className="flex justify-between text-[8px] font-bold text-stone-400 px-1">
                        <span>0%</span>
                        <span>{humidity}%</span>
                        <span>100%</span>
                      </div>
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest flex items-center gap-2">
                        <Thermometer size={12} /> Temp (°C)
                      </label>
                      <input 
                        type="number" 
                        value={temp}
                        onChange={(e) => setTemp(Number(e.target.value))}
                        className="w-full bg-stone-50 p-4 rounded-2xl border border-transparent focus:border-agri-green/20 outline-none text-sm font-bold text-stone-800"
                      />
                   </div>
                </div>

                <button 
                  onClick={handlePredict}
                  disabled={loading}
                  className="w-full bg-agri-green text-white py-5 rounded-[24px] font-bold text-sm uppercase tracking-widest shadow-xl shadow-agri-green/10 hover:scale-[1.01] active:scale-95 transition-all disabled:grayscale disabled:opacity-50 flex items-center justify-center gap-3"
                >
                   {loading ? (
                     <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                   ) : (
                     <>
                        <Play size={18} fill="currentColor" />
                        Run Forecast Engine
                     </>
                   )}
                </button>

                <AnimatePresence>
                  {prediction && (
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-8 p-8 bg-stone-50 rounded-[32px] border border-stone-100 relative overflow-hidden"
                    >
                       <div className="flex items-center gap-3 mb-6">
                          <div className="w-10 h-10 rounded-2xl bg-agri-green text-white flex items-center justify-center shadow-lg">
                             <CheckCircle2 size={20} />
                          </div>
                          <div>
                             <h4 className="text-lg font-serif italic text-stone-800">Forecast Outcome</h4>
                             <p className="text-[8px] text-stone-400 font-bold uppercase tracking-widest">Verified AI Model</p>
                          </div>
                       </div>
                       <div className="bg-white p-6 rounded-2xl border border-stone-100 shadow-sm whitespace-pre-wrap text-xs font-medium text-stone-600 leading-relaxed">
                          {prediction}
                       </div>
                    </motion.div>
                  )}
                </AnimatePresence>
            </div>
         </div>

         {/* Sidebar Stats */}
         <div className="lg:w-80 flex flex-col gap-8">
            <div className="bg-white rounded-[48px] p-8 border border-stone-100 shadow-sm">
                <h3 className="text-xs font-bold uppercase tracking-widest text-stone-400 mb-6 flex items-center gap-2">
                  <History size={14} /> Telemetry
                </h3>
                <div className="space-y-4">
                   <StatCard title="pH Level" active color="bg-green-900" icon="https://api.iconify.design/noto:potable-water.svg" sub="Optimal Range" />
                   <StatCard title="Humidity" icon="https://api.iconify.design/noto:water-wave.svg" sub="85% Ambient" />
                   <StatCard title="Humus Index" icon="https://api.iconify.design/noto:potted-plant.svg" sub="Coop Standard" />
                   <StatCard title="Soil Micro" icon="https://api.iconify.design/noto:microbe.svg" sub="Analyzed" />
                </div>
            </div>
         </div>
       </div>
    </div>
  );
}

function StatCard({ title, icon, active, color, sub }: { title: string, icon: string, active?: boolean, color?: string, sub?: string }) {
  return (
    <div className={`${active ? (color || 'bg-agri-green') : 'bg-white border border-stone-100'} rounded-[32px] p-6 flex flex-col justify-between h-44 shadow-sm transition-all hover:scale-[1.02] active:scale-95 group overflow-hidden relative`}>
      <div className="flex justify-between items-start z-10">
         <div className={`w-10 h-10 ${active ? 'bg-white/20' : 'bg-stone-50'} backdrop-blur-md rounded-xl flex items-center justify-center border ${active ? 'border-white/30' : 'border-stone-100'}`}>
            <img src={icon} className="w-5 h-5 grayscale brightness-110" alt={title} />
         </div>
      </div>
      <div className="z-10 mt-4">
         <h4 className={`text-base font-serif font-bold ${active ? 'text-white' : 'text-stone-800'} leading-none mb-1`}>{title}</h4>
         <p className={`text-[8px] font-bold uppercase tracking-widest ${active ? 'text-stone-300' : 'text-stone-400'}`}>{sub}</p>
      </div>
      {active && (
        <div className="absolute bottom-0 right-0 w-20 h-20 bg-white/5 rounded-full -mr-10 -mb-10 pointer-events-none"></div>
      )}
    </div>
  );
}
