import React, { useEffect, useState } from 'react';
import { Sun, Wind, CloudRain, Droplets, Thermometer, Calendar } from 'lucide-react';
import { motion } from 'motion/react';

interface ForecastDay {
  date: string;
  maxTemp: number;
  minTemp: number;
  precipitation: number;
  windSpeed: number;
}

export default function Monitoring() {
  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Real-time soil data state
  const [soilData, setSoilData] = useState({
    nitrogen: 80,
    phosphorus: 55,
    potassium: 72,
    pH: 6.8,
    moisture: 62
  });
  const [lastSync, setLastSync] = useState(new Date());
  const [isSyncing, setIsSyncing] = useState(false);

  // Mock API / Sensor Simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setIsSyncing(true);
      
      // Simulate network delay
      setTimeout(() => {
        setSoilData(prev => ({
          nitrogen: Math.min(100, Math.max(0, prev.nitrogen + (Math.random() - 0.5) * 4)),
          phosphorus: Math.min(100, Math.max(0, prev.phosphorus + (Math.random() - 0.5) * 3)),
          potassium: Math.min(100, Math.max(0, prev.potassium + (Math.random() - 0.5) * 3)),
          pH: parseFloat(Math.min(14, Math.max(0, prev.pH + (Math.random() - 0.5) * 0.2)).toFixed(1)),
          moisture: Math.min(100, Math.max(0, prev.moisture + (Math.random() - 0.5) * 3))
        }));
        setLastSync(new Date());
        setIsSyncing(false);
      }, 800);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const getSoilStatus = () => {
    const avgNutrients = (soilData.nitrogen + soilData.phosphorus + soilData.potassium) / 3;
    if (avgNutrients > 70 && soilData.pH >= 6.0 && soilData.pH <= 7.5) return { label: 'Excellent', color: 'bg-primary' };
    if (avgNutrients > 50) return { label: 'Stable', color: 'bg-secondary' };
    return { label: 'Attention Needed', color: 'bg-error' };
  };

  const status = getSoilStatus();

  useEffect(() => {
    async function fetchWeather() {
      try {
        const response = await fetch(
          'https://api.open-meteo.com/v1/forecast?latitude=-7.47&longitude=112.67&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&timezone=auto'
        );
        const data = await response.json();
        
        const formattedForecast = data.daily.time.map((time: string, index: number) => ({
          date: time,
          maxTemp: data.daily.temperature_2m_max[index],
          minTemp: data.daily.temperature_2m_min[index],
          precipitation: data.daily.precipitation_probability_max[index],
          windSpeed: data.daily.wind_speed_10m_max[index],
        }));
        
        setForecast(formattedForecast);
      } catch (error) {
        console.error('Error fetching weather:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchWeather();
  }, []);

  return (
    <div className="min-h-screen bg-surface">
      <div className="px-6 pt-12 pb-24">
        {/* Precision Monitoring Header */}
        <section className="bg-white rounded-[40px] p-8 shadow-sm border border-surface-variant/30 mb-6 font-manrope">
           <div className="flex justify-between items-center mb-10">
              <div className="flex flex-col">
                <h2 className="text-2xl font-h2 font-bold text-primary">Precision Monitoring</h2>
                <div className="flex items-center gap-2 mt-1">
                  <div className={`w-2 h-2 rounded-full ${isSyncing ? 'bg-secondary animate-pulse' : 'bg-primary'}`}></div>
                  <span className="text-[10px] text-outline font-bold uppercase tracking-widest font-label-caps">
                    {isSyncing ? 'Syncing with IoT API...' : `Updated ${lastSync.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`}
                  </span>
                </div>
              </div>
              <span className="text-[10px] text-outline font-bold uppercase tracking-widest font-label-caps">Field 04 • Live</span>
           </div>
           
           <div className="grid grid-cols-2 gap-4">
              <WeatherWidget label="Climate" value={forecast[0] ? `${forecast[0].maxTemp}°C` : '24.5°C'} sub="85% Humid" color="text-primary" />
              <WeatherWidget label="Soil Health" value={`${soilData.pH} pH`} sub={status.label} color={status.color.replace('bg-', 'text-')} />
              <WeatherWidget label="Moisture" value={`${Math.round(soilData.moisture)}%`} sub="Real-time Feed" color="text-primary-container" />
              <WeatherWidget label="Wind" value={forecast[0] ? `${forecast[0].windSpeed} km/h` : '12 km/h'} sub="North West" color="text-outline" />
           </div>
        </section>

        {/* 7-Day Forecast Section */}
        <section className="agri-card mb-6 font-manrope">
          <div className="flex items-center justify-between mb-6">
            <h4 className="text-xl font-bold font-h3 text-primary">7-Day Forecast</h4>
            <Calendar size={18} className="text-outline" />
          </div>
          
          <div className="space-y-4 overflow-x-auto no-scrollbar">
            {loading ? (
              <div className="flex justify-center p-4">
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : (
              <div className="min-w-[400px] flex flex-col gap-3">
                {forecast.map((day, idx) => (
                  <div key={day.date} className="flex items-center justify-between p-3 bg-surface-container-low rounded-2xl border border-surface-variant hover:bg-white transition-colors group">
                    <div className="w-16">
                      <span className="text-[10px] font-bold text-outline uppercase tracking-tighter font-label-caps">
                        {idx === 0 ? 'Today' : new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 flex-1 justify-center">
                      <div className="flex items-center gap-1">
                        <Thermometer size={12} className="text-secondary" />
                        <span className="text-xs font-bold text-on-surface">{Math.round(day.maxTemp)}° / {Math.round(day.minTemp)}°</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <CloudRain size={12} className="text-primary-container" />
                        <span className="text-[10px] font-bold text-on-surface-variant">{day.precipitation}%</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Wind size={12} className="text-outline" />
                        <span className="text-[10px] font-bold text-on-surface-variant font-manrope">{Math.round(day.windSpeed)} km/h</span>
                      </div>
                    </div>
                    <div className="w-8 flex justify-end">
                      {day.precipitation > 50 ? (
                        <CloudRain size={16} className="text-primary animate-pulse" />
                      ) : (
                        <Sun size={16} className="text-secondary group-hover:rotate-45 transition-transform" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Moisture Detail */}
        <div className="agri-card mb-6 overflow-hidden relative font-manrope">
           <div className="absolute top-0 right-0 w-32 h-32 bg-surface-container-low rounded-full -mr-16 -mt-16 border border-surface-variant"></div>
           <div className="flex items-center justify-between relative z-10">
              <div className="flex items-center gap-6">
                <div className="relative w-24 h-24">
                   <svg className="w-full h-full transform -rotate-90">
                      <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-surface-container" />
                      <motion.circle 
                        cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" 
                        strokeDasharray={251.2}
                        initial={{ strokeDashoffset: 251.2 }}
                        animate={{ strokeDashoffset: 251.2 * (1 - soilData.moisture / 100) }}
                        className="text-primary transition-all duration-1000"
                      />
                   </svg>
                   <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-2xl font-bold font-h2 text-primary">{Math.round(soilData.moisture)}%</span>
                   </div>
                </div>
                <div>
                   <h4 className="text-xl font-bold font-h3 text-primary">Field Moisture</h4>
                   <p className="text-outline text-xs font-bold uppercase tracking-widest mt-1 font-label-caps">Healthy Zone</p>
                </div>
              </div>
           </div>
        </div>

        {/* Soil Status Breakdown */}
        <div className="agri-card font-manrope">
           <div className="flex items-center justify-between mb-8">
              <h4 className="text-xl font-bold font-h3 text-primary">Nutrient Density</h4>
              <div className="p-2 bg-surface-container-low rounded-lg">
                 <Droplets size={16} className="text-primary" />
              </div>
           </div>
           
           <div className="space-y-6">
              <NutrientBar label="Nitrogen" value={soilData.nitrogen > 70 ? "High" : soilData.nitrogen > 40 ? "Medium" : "Low"} current={soilData.nitrogen} color="bg-primary" />
              <NutrientBar label="Phosphorus" value={soilData.phosphorus > 70 ? "High" : soilData.phosphorus > 40 ? "Medium" : "Low"} current={soilData.phosphorus} color="bg-secondary" />
              <NutrientBar label="Potassium" value={soilData.potassium > 70 ? "Optimal" : soilData.potassium > 40 ? "Stable" : "Low"} current={soilData.potassium} color="bg-primary-container" />
           </div>

           <div className="mt-8 p-4 bg-surface-container-low rounded-2xl border border-surface-variant/30 flex items-center gap-4">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white ${status.color} shadow-lg shadow-primary/10`}>
                 <Droplets size={24} />
              </div>
              <div>
                 <p className="text-[10px] font-bold uppercase tracking-widest text-outline">Overall Vitality</p>
                 <p className="text-lg font-bold text-primary">{status.label} Condition</p>
              </div>
           </div>

           {/* Nitrogen Detail View */}
           <div className="mt-10 pt-8 border-t border-surface-variant/30 space-y-4">
              <div className="flex justify-between items-center px-1">
                 <h4 className="text-xl font-bold font-h3 text-primary">Nitrogen Detail</h4>
                 <span className="text-2xl font-bold font-h2 text-primary">{Math.round(soilData.nitrogen)}%</span>
              </div>
              
              <div className="flex gap-1 h-2.5">
                {/* Low Segment (0-40) */}
                <div className="flex-[4] bg-surface-container rounded-l-full relative overflow-hidden">
                  <motion.div 
                    className="absolute inset-0 bg-primary opacity-30"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: Math.min(1, soilData.nitrogen / 40) }}
                    style={{ originX: 0 }}
                    transition={{ duration: 1, ease: "easeOut" }}
                  />
                </div>
                
                {/* Medium Segment (40-70) */}
                <div className="flex-[3] bg-surface-container relative overflow-hidden">
                  <motion.div 
                    className="absolute inset-0 bg-primary opacity-60"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: soilData.nitrogen > 40 ? Math.min(1, (soilData.nitrogen - 40) / 30) : 0 }}
                    style={{ originX: 0 }}
                    transition={{ duration: 1, ease: "easeOut" }}
                  />
                </div>
                
                {/* High Segment (70-100) */}
                <div className="flex-[3] bg-surface-container rounded-r-full relative overflow-hidden">
                  <motion.div 
                    className="absolute inset-0 bg-primary"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: soilData.nitrogen > 70 ? Math.min(1, (soilData.nitrogen - 70) / 30) : 0 }}
                    style={{ originX: 0 }}
                    transition={{ duration: 1, ease: "easeOut" }}
                  />
                </div>
              </div>
              
              <div className="flex justify-between px-1 text-[8px] font-bold text-outline opacity-40 uppercase tracking-tighter">
                <span>Critical Low</span>
                <span>Sustainable</span>
                <span>Productive High</span>
              </div>

              <div className="bg-primary/5 p-4 rounded-2xl border border-primary/10">
                 <p className="text-xs text-primary-container leading-relaxed">
                   <strong className="block mb-1">Crop Growth Impact:</strong>
                   Nitrogen is essential for vegetative growth and chlorophyll production. Higher levels during the early stages ensure strong stem development and lush foliage.
                 </p>
              </div>
           </div>

           <div className="mt-10 pt-8 border-t border-surface-variant/30 space-y-3">
              <div className="flex justify-between items-center px-1">
                 <span className="font-bold text-xs uppercase tracking-widest text-outline font-label-caps">Total soil pH</span>
                 <span className={`font-bold font-h3 ${soilData.pH < 6.0 ? 'text-red-500' : soilData.pH <= 7.5 ? 'text-orange-500' : 'text-yellow-500'}`}>{soilData.pH} {soilData.pH < 6.0 ? 'Acidic' : soilData.pH <= 7.5 ? 'Balanced' : 'Alkaline'}</span>
              </div>
              
              <div className="flex gap-1 h-2.5">
                {/* Acidic Segment (0-6.0) */}
                <div className="flex-[6] bg-surface-container rounded-l-full relative overflow-hidden">
                  <motion.div 
                    className="absolute inset-0 bg-red-500"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: Math.min(1, soilData.pH / 6) }}
                    style={{ originX: 0 }}
                    transition={{ duration: 1, ease: "easeOut" }}
                  />
                </div>
                
                {/* Optimal Segment (6.0-7.5) */}
                <div className="flex-[1.5] bg-surface-container relative overflow-hidden">
                  <motion.div 
                    className="absolute inset-0 bg-orange-500"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: soilData.pH > 6 ? Math.min(1, (soilData.pH - 6) / 1.5) : 0 }}
                    style={{ originX: 0 }}
                    transition={{ duration: 1, ease: "easeOut" }}
                  />
                </div>
                
                {/* Alkaline Segment (7.5-14.0) */}
                <div className="flex-[6.5] bg-surface-container rounded-r-full relative overflow-hidden">
                  <motion.div 
                    className="absolute inset-0 bg-yellow-400"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: soilData.pH > 7.5 ? Math.min(1, (soilData.pH - 7.5) / 6.5) : 0 }}
                    style={{ originX: 0 }}
                    transition={{ duration: 1, ease: "easeOut" }}
                  />
                </div>
              </div>

              <div className="flex justify-between px-1 text-[8px] font-bold text-outline opacity-40 uppercase tracking-tighter">
                <span>Acidic ({"<"}6.0)</span>
                <span>Optimal (6.0-7.5)</span>
                <span>Alkaline ({">"}7.5)</span>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}

function WeatherWidget({ label, value, sub, color }: { label: string, value: string, sub: string, color: string }) {
  return (
    <div className="bg-surface-container-low p-5 rounded-3xl border border-surface-variant shadow-sm transition-all hover:bg-white hover:shadow-md">
      <p className="text-[9px] uppercase tracking-wider text-outline font-bold mb-2 font-label-caps">{label}</p>
      <p className={`text-2xl font-h2 ${color} leading-none mb-2`}>{value}</p>
      <p className="text-[10px] font-bold text-primary/60 uppercase tracking-tighter font-manrope">{sub}</p>
    </div>
  );
}

function NutrientBar({ label, value, current, color }: { label: string, value: string, current: number, color: string }) {
  const percentage = Math.round(current);
  
  // Thresholds: Low (0-40), Medium (40-70), Optimal (70-100)
  return (
    <div className="space-y-2 font-manrope">
      <div className="flex justify-between items-end text-[10px] font-bold uppercase tracking-widest font-label-caps">
         <div className="flex flex-col gap-0.5">
           <span className="text-outline text-[8px] opacity-70">{label}</span>
           <span className="text-primary text-sm font-h3 lowercase tracking-normal">{value}</span>
         </div>
         <span className="text-primary text-base font-h2">{percentage}%</span>
      </div>
      
      <div className="flex gap-1 h-2.5">
        {/* Segment 1: Low (0-40) */}
        <div className="flex-1 bg-surface-container rounded-l-full relative overflow-hidden">
          <motion.div 
            className={`absolute inset-0 ${color}`}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: Math.min(1, current / 40) }}
            style={{ originX: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </div>
        
        {/* Segment 2: Medium (40-70) */}
        <div className="flex-1 bg-surface-container relative overflow-hidden">
          <motion.div 
            className={`absolute inset-0 ${color}`}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: current > 40 ? Math.min(1, (current - 40) / 30) : 0 }}
            style={{ originX: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </div>
        
        {/* Segment 3: High (70-100) */}
        <div className="flex-1 bg-surface-container rounded-r-full relative overflow-hidden">
          <motion.div 
            className={`absolute inset-0 ${color}`}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: current > 70 ? Math.min(1, (current - 70) / 30) : 0 }}
            style={{ originX: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </div>
      </div>

      <div className="flex justify-between px-1 text-[8px] font-bold text-outline opacity-40 uppercase tracking-tighter">
        <span>Low</span>
        <span>Medium</span>
        <span>Optimal</span>
      </div>
    </div>
  );
}
