import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { 
  Sun, 
  Cloud, 
  CloudRain, 
  CloudSnow, 
  CloudLightning, 
  CloudFog, 
  Wind,
  Loader2,
  CalendarDays
} from 'lucide-react';
import { fetch7DayForecast, WeatherData } from '../services/weatherService';

interface WeatherForecastProps {
  coords: string;
}

export default function WeatherForecast({ coords }: WeatherForecastProps) {
  const [forecast, setForecast] = useState<WeatherData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadWeather() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetch7DayForecast(coords);
        setForecast(data);
      } catch (err) {
        setError('Weather data unavailable');
      } finally {
        setLoading(false);
      }
    }
    loadWeather();
  }, [coords]);

  const getWeatherIcon = (code: number) => {
    if (code === 0) return <Sun className="text-amber-500" />;
    if (code >= 1 && code <= 3) return <Cloud className="text-blue-400" />;
    if (code >= 45 && code <= 48) return <CloudFog className="text-gray-400" />;
    if (code >= 51 && code <= 67) return <CloudRain className="text-blue-600" />;
    if (code >= 71 && code <= 77) return <CloudSnow className="text-blue-200" />;
    if (code >= 80 && code <= 82) return <CloudRain className="text-blue-700" />;
    if (code >= 95 && code <= 99) return <CloudLightning className="text-purple-600" />;
    return <Cloud className="text-gray-400" />;
  };

  const dayName = (dateStr: string) => {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(date);
  };

  if (loading) {
    return (
      <div className="agri-card h-full flex flex-col items-center justify-center min-h-[320px]">
        <Loader2 className="animate-spin text-primary mb-4" size={32} />
        <span className="label-caps text-xs opacity-50 tracking-widest">GATHERING METEOROLOGICAL DATA...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="agri-card h-full flex flex-col items-center justify-center min-h-[320px] text-error">
        <CloudRain size={32} className="mb-4 opacity-50" />
        <span className="label-caps text-xs tracking-widest">{error}</span>
      </div>
    );
  }

  return (
    <div className="agri-card !p-0 overflow-hidden flex flex-col h-full">
      <div className="p-4 border-b border-outline-variant flex justify-between items-center bg-stone-50/50">
        <div className="flex items-center gap-3">
          <CalendarDays className="text-primary" size={20} />
          <h2 className="headline-sm text-on-background">7-Day Forecast</h2>
        </div>
        <div className="px-2 py-1 bg-primary/10 rounded-lg text-[9px] font-black text-primary uppercase">
          Meteorological Cluster
        </div>
      </div>
      
      <div className="flex-1 overflow-x-auto scrollbar-hide py-4">
        <div className="flex gap-4 px-6 min-w-max h-full items-center">
          {forecast.map((day, i) => (
            <motion.div
              key={day.time}
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex flex-col items-center gap-3 bg-white border border-outline-variant rounded-2xl p-4 min-w-[90px] shadow-sm hover:shadow-md hover:border-primary/30 transition-all cursor-default group"
            >
              <span className={`label-caps text-[10px] font-black tracking-widest ${i === 0 ? 'text-primary' : 'text-on-surface-variant'}`}>
                {i === 0 ? 'TODAY' : dayName(day.time)}
              </span>
              
              <div className="p-2 bg-stone-50 rounded-xl group-hover:scale-110 transition-transform">
                {getWeatherIcon(day.weatherCode)}
              </div>
              
              <div className="flex flex-col items-center">
                <span className="text-sm font-black text-on-background">{Math.round(day.tempMax)}°</span>
                <span className="text-[10px] font-bold text-on-surface-variant opacity-60">{Math.round(day.tempMin)}°</span>
              </div>
              
              <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden mt-1">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${60 + Math.random() * 40}%` }}
                  className="h-full bg-primary/20"
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
      
      <div className="p-3 border-t border-outline-variant bg-stone-50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Wind size={14} className="text-primary/60" />
          <span className="text-[9px] font-black text-stone-500 uppercase tracking-widest leading-none">
            Wind Variance: 4.2 - 8.1 m/s
          </span>
        </div>
        <div className="w-2 h-2 rounded-full bg-primary/20 animate-pulse"></div>
      </div>
    </div>
  );
}
