import React, { useState } from 'react';
import { 
  TrendingUp, 
  Droplets, 
  BarChart3, 
  Brain, 
  Calendar, 
  Settings2, 
  Filter,
  ArrowRight,
  Sprout,
  MoreVertical,
  Activity,
  Wifi,
  Bluetooth,
  Link2,
  RefreshCw,
  LineChart as LineChartIcon,
  BrainCircuit
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  LineChart,
  Line,
  Legend
} from 'recharts';
import GlobalStatisticMap from './GlobalStatisticMap';

const yieldData = [
  { week: 'Week 1', yield: 10 },
  { week: 'Week 2', yield: 15 },
  { week: 'Week 3', yield: 25 },
  { week: 'Week 4', yield: 20 },
  { week: 'Week 5', yield: 35 },
  { week: 'Week 6', yield: 30 },
  { week: 'Week 7', yield: 45 },
];

const waterData = [
  { day: 'Mon', actual: 4.2, predicted: 4.5 },
  { day: 'Tue', actual: 3.8, predicted: 4.0 },
  { day: 'Wed', actual: 4.5, predicted: 4.2 },
  { day: 'Thu', actual: 8.5, predicted: 5.0 },
  { day: 'Fri', actual: 5.2, predicted: 5.5 },
  { day: 'Sat', actual: 4.8, predicted: 4.8 },
  { day: 'Sun', actual: 7.0, predicted: 6.0 },
];

const multiParamData = {
  daily: [
    { time: '00:00', pH: 6.2, humidity: 45, temp: 20, npk: 40, rain: 0 },
    { time: '04:00', pH: 6.1, humidity: 50, temp: 18, npk: 38, rain: 2 },
    { time: '08:00', pH: 6.3, humidity: 60, temp: 22, npk: 42, rain: 5 },
    { time: '12:00', pH: 6.4, humidity: 40, temp: 28, npk: 45, rain: 0 },
    { time: '16:00', pH: 6.4, humidity: 35, temp: 30, npk: 44, rain: 0 },
    { time: '20:00', pH: 6.3, humidity: 45, temp: 24, npk: 41, rain: 0 },
  ],
  weekly: [
    { time: 'Mon', pH: 6.2, humidity: 50, temp: 24, npk: 40, rain: 10 },
    { time: 'Tue', pH: 6.1, humidity: 55, temp: 22, npk: 42, rain: 15 },
    { time: 'Wed', pH: 6.3, humidity: 60, temp: 23, npk: 45, rain: 5 },
    { time: 'Thu', pH: 6.4, humidity: 65, temp: 21, npk: 48, rain: 20 },
    { time: 'Fri', pH: 6.5, humidity: 45, temp: 26, npk: 44, rain: 0 },
    { time: 'Sat', pH: 6.4, humidity: 40, temp: 28, npk: 41, rain: 0 },
    { time: 'Sun', pH: 6.2, humidity: 48, temp: 25, npk: 40, rain: 5 },
  ],
  monthly: [
    { time: 'Week 1', pH: 6.2, humidity: 55, temp: 22, npk: 40, rain: 30 },
    { time: 'Week 2', pH: 6.1, humidity: 60, temp: 24, npk: 42, rain: 25 },
    { time: 'Week 3', pH: 6.4, humidity: 45, temp: 26, npk: 45, rain: 10 },
    { time: 'Week 4', pH: 6.5, humidity: 40, temp: 28, npk: 48, rain: 5 },
  ]
};

interface StatisticsProps {
  onNavigate: (view: any) => void;
}

export default function Statistics({ onNavigate }: StatisticsProps) {
  const [timeRange, setTimeRange] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [isIotConnecting, setIsIotConnecting] = useState(false);
  const [iotStatus, setIotStatus] = useState<'disconnected' | 'connected'>('disconnected');
  const [aiAnalysis, setAiAnalysis] = useState("");

  const handleIotConnect = () => {
    setIsIotConnecting(true);
    setTimeout(() => {
      setIsIotConnecting(false);
      setIotStatus('connected');
    }, 2000);
  };

  const handleGenerateAISummary = () => {
    setAiAnalysis("Analyzing data trends...");
    setTimeout(() => {
      setAiAnalysis(`Based on the ${timeRange} data: Current pH levels are stable around 6.3. Humidity is inversely proportional to temperature, spiking in early mornings. NPK levels are optimal and show steady uptake. Rainfall has been adequate, reducing the need for manual irrigation. Recommendation: Continue current fertilization schedule.`);
    }, 1500);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="headline-lg text-on-surface">Data Intelligence</h1>
          <p className="body-md text-on-surface-variant mt-1 italic">Real-time telemetry and predictive models powered by Gemini.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button 
            onClick={handleIotConnect}
            disabled={isIotConnecting || iotStatus === 'connected'}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-sm font-bold transition-all shadow-sm ${
              iotStatus === 'connected' 
              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
              : 'bg-surface-container-lowest text-on-surface-variant border border-outline-variant hover:bg-surface-container-low'
            }`}
          >
            {isIotConnecting ? <RefreshCw className="animate-spin" size={16} /> : iotStatus === 'connected' ? <Wifi size={16} /> : <Bluetooth size={16} />}
            {isIotConnecting ? 'Syncing...' : iotStatus === 'connected' ? 'IoT Synced' : 'Connect Sensors'}
          </button>
          <div className="flex flex-wrap items-center gap-2 bg-surface-container-lowest p-2 border border-outline-variant rounded-2xl shadow-sm">
            <div className="flex items-center gap-2 px-3 border-r border-outline-variant">
              <Calendar size={18} className="text-on-surface-variant" />
              <select 
                className="bg-transparent border-none text-sm font-bold text-on-surface focus:ring-0 py-1 pl-1 pr-6 cursor-pointer"
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value as any)}
              >
                <option value="daily">Today</option>
                <option value="weekly">This Week</option>
                <option value="monthly">This Month</option>
              </select>
            </div>
            <div className="flex items-center gap-2 px-3 border-r border-outline-variant">
              <Sprout size={18} className="text-on-surface-variant" />
              <select className="bg-transparent border-none text-sm font-bold text-on-surface focus:ring-0 py-1 pl-1 pr-6 cursor-pointer">
                <option>All Crops</option>
                <option>Winter Wheat</option>
                <option>Soybeans</option>
              </select>
            </div>
            <button className="flex items-center justify-center bg-primary text-white h-9 w-9 rounded-xl hover:bg-primary-container transition-all">
              <Filter size={18} />
            </button>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        <SoilMetricCard 
          title="Soil Moisture" 
          progress={72} 
          label="72%" 
          color="#6D4C41" 
          subtext="+2% today"
          trend="↗"
        />
        <SoilMetricCard 
          title="pH Level" 
          progress={65} 
          label="6.1" 
          color="#FBC02D" 
          subtext="Slightly Acidic" 
        />
        <SoilMetricCard 
          title="Nitrogen (N)" 
          progress={80} 
          label="Opt" 
          color="#6D4C41" 
          subtext="Optimal Range" 
        />
        <SoilMetricCard 
          title="Soil Temp" 
          progress={60} 
          label="21°" 
          color="#2E7D32" 
          subtext="Stable" 
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Multi-Parameter Graph */}
        <motion.article 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="md:col-span-8 lg:col-span-8 agri-card flex flex-col gap-6 relative"
        >
          {iotStatus === 'disconnected' && (
            <div className="absolute inset-0 bg-surface/50 backdrop-blur-sm z-20 flex items-center justify-center rounded-[24px]">
              <div className="bg-surface p-6 rounded-2xl shadow-xl border border-outline-variant text-center max-w-sm">
                <Bluetooth className="mx-auto text-on-surface-variant mb-4" size={32} />
                <h3 className="font-bold text-on-surface mb-2">Sensor Connection Required</h3>
                <p className="text-sm text-on-surface-variant mb-4">Connect your IoT sensors to view real-time multi-parameter telemetry data.</p>
                <button onClick={handleIotConnect} className="bg-primary hover:bg-primary-container hover:text-on-primary-container transition-colors text-white py-2 px-6 rounded-xl font-bold label-caps">
                  {isIotConnecting ? 'SYNCING...' : 'CONNECT NOW'}
                </button>
              </div>
            </div>
          )}

          <div className="flex justify-between items-start">
            <div>
              <h2 className="headline-sm text-on-surface flex items-center gap-3">
                Live Soil Telemetry
                <span className="bg-secondary-container text-on-secondary-container label-caps text-[9px] px-2 py-1 rounded-full shrink-0">Real-Time</span>
              </h2>
              <p className="body-md text-on-surface-variant text-sm mt-1">Multi-parameter overview of pH, Humidity, Temperature, NPK and Rainfall.</p>
            </div>
            <div className="flex items-center gap-2">
               {iotStatus === 'connected' && <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-600"><span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> ONLINE</span>}
               <button className="text-on-surface-variant hover:text-primary transition-colors p-2">
                 <MoreVertical size={20} />
               </button>
            </div>
          </div>
          
          <div className="h-[300px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={multiParamData[timeRange]} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edeeed" />
                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#717973' }} />
                <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#717973' }} />
                <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#717973' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.1)' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', fontWeight: 600 }} />
                <Line yAxisId="left" type="monotone" dataKey="humidity" stroke="#3b82f6" strokeWidth={3} dot={false} strokeOpacity={0.8} />
                <Line yAxisId="left" type="monotone" dataKey="temp" stroke="#f59e0b" strokeWidth={3} dot={false} strokeOpacity={0.8} />
                <Line yAxisId="right" type="stepAfter" dataKey="rain" stroke="#8b5cf6" strokeWidth={3} strokeOpacity={0.5} />
                <Line yAxisId="left" type="monotone" dataKey="pH" stroke="#10b981" strokeWidth={3} dot={false} />
                <Line yAxisId="left" type="monotone" dataKey="npk" stroke="#ef4444" strokeWidth={2} strokeDasharray="5 5" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.article>

        {/* AI Auto Summary */}
        <motion.article 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="md:col-span-4 lg:col-span-4 agri-card flex flex-col relative overflow-hidden bg-primary text-white shadow-xl"
        >
           <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
              <Brain size={140} />
           </div>
           
           <div className="relative z-10 flex flex-col h-full">
              <div className="flex items-center gap-3 mb-6">
                 <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-md shrink-0">
                    <BrainCircuit size={20} className="text-white" />
                 </div>
                 <div>
                    <h3 className="font-bold text-lg leading-tight">AI Graph Analysis</h3>
                    <p className="text-xs text-white/70 font-medium">Auto-reads and interprets data</p>
                 </div>
              </div>

              <div className="flex-1 bg-black/20 rounded-xl p-4 border border-white/10 mb-4 overflow-y-auto">
                 {aiAnalysis ? (
                    <p className="text-sm font-medium leading-relaxed opacity-90">{aiAnalysis}</p>
                 ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center opacity-70">
                       <LineChartIcon size={24} className="mb-2" />
                       <p className="text-sm">Click generate to let AI analyze your current graph data.</p>
                    </div>
                 )}
              </div>

              <button 
                 onClick={handleGenerateAISummary}
                 disabled={aiAnalysis === "Analyzing data trends..." || (iotStatus === 'disconnected' && !aiAnalysis)}
                 className="w-full py-3 bg-white text-primary hover:bg-white/90 rounded-xl font-bold label-caps flex justify-center items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                 {aiAnalysis === "Analyzing data trends..." ? <RefreshCw className="animate-spin" size={16} /> : <Brain size={16} />}
                 {aiAnalysis === "Analyzing data trends..." ? 'ANALYZING...' : 'GENERATE AI SUMMARY'}
              </button>
           </div>
        </motion.article>
      </div>

      <GlobalStatisticMap />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Main Yield Prediction Chart */}
        <motion.article 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="md:col-span-8 lg:col-span-9 agri-card flex flex-col gap-6"
        >
          <div className="flex justify-between items-start">
            <div>
              <h2 className="headline-sm text-on-surface flex items-center gap-3">
                Yield Prediction Model
                <span className="bg-secondary-container text-on-secondary-container label-caps text-[9px] px-2 py-1 rounded-full shrink-0">AI Powered</span>
              </h2>
              <p className="body-md text-on-surface-variant text-sm mt-1">Estimated harvest volume based on current weather and soil telemetry.</p>
            </div>
            <button className="text-on-surface-variant hover:text-primary transition-colors p-2">
              <MoreVertical size={20} />
            </button>
          </div>
          
          <div className="h-[320px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={yieldData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="yieldGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#012d1d" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#012d1d" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f1f0" />
                <XAxis 
                  dataKey="week" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#717973' }} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#717973' }}
                />
                <Tooltip 
                   contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.1)' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="yield" 
                  stroke="#012d1d" 
                  strokeWidth={4} 
                  fillOpacity={1} 
                  fill="url(#yieldGradient)" 
                  animationDuration={2000}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.article>

        {/* Sidebar Cards */}
        <div className="md:col-span-4 lg:col-span-3 flex flex-col gap-6">
          <article className="agri-card flex flex-col justify-between group">
            <div>
              <p className="label-caps text-on-surface-variant text-[10px]">Current Est. Variance</p>
              <div className="flex items-baseline gap-2 mt-2">
                <h3 className="data-display text-on-surface">+4.2%</h3>
                <TrendingUp size={20} className="text-primary group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
            <div className="mt-8 pt-6 border-t border-outline-variant">
              <div className="flex justify-between items-center mb-2">
                <span className="body-md text-xs text-on-surface-variant font-bold">Confidence Score</span>
                <span className="label-sm text-primary">92%</span>
              </div>
              <div className="w-full bg-surface-variant h-2 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '92%' }}
                  className="bg-primary h-full rounded-full" 
                />
              </div>
            </div>
          </article>

          <article className="bg-primary text-white rounded-2xl p-6 flex flex-col justify-between h-full relative overflow-hidden shadow-xl">
            <div className="absolute -top-4 -right-4 opacity-10">
              <Brain size={120} />
            </div>
            <div className="relative z-10">
              <p className="label-caps text-white/60 text-[10px]">Insight Generated</p>
              <p className="body-md mt-4 leading-relaxed font-medium">
                Optimal harvest window approaching for Sector B. Soil moisture depletion rate indicates need for 15mm irrigation before Thursday.
              </p>
            </div>
            <button 
              onClick={() => onNavigate('rotation')}
              className="relative z-10 mt-6 self-start text-white border border-white/30 hover:bg-white/10 px-4 py-2 rounded-xl label-caps text-[10px] transition-colors flex items-center gap-2 group"
            >
              Consult Rotation Planner
              <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </article>
        </div>

        {/* Water Usage */}
        <motion.article 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="md:col-span-6 agri-card"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="headline-sm text-on-surface">Water Usage Efficiency</h2>
            <Droplets className="text-primary" size={20} />
          </div>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={waterData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edeeed" />
                <XAxis 
                  dataKey="day" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#717973' }} 
                />
                <YAxis 
                   axisLine={false} 
                   tickLine={false} 
                   tick={{ fontSize: 10, fontWeight: 700, fill: '#717973' }}
                />
                <Tooltip 
                   cursor={{ fill: '#f3f4f3' }}
                   contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="actual" fill="#012d1d" radius={[4, 4, 0, 0]} barSize={24} />
                <Bar dataKey="predicted" fill="#f0f1f0" radius={[4, 4, 0, 0]} barSize={12} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-between border-t border-outline-variant pt-4 mt-4">
            <div className="flex items-center gap-2 text-[10px] font-bold text-on-surface-variant uppercase">
              <div className="w-2.5 h-2.5 rounded-full bg-primary"></div>
              Actual Usage
            </div>
            <div className="flex items-center gap-2 text-[10px] font-bold text-on-surface-variant uppercase">
              <div className="w-2.5 h-2.5 rounded-full bg-surface-container-high border border-outline-variant"></div>
              Predicted Needs
            </div>
          </div>
        </motion.article>

        {/* NDVI Index */}
        <motion.article 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="md:col-span-6 agri-card"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="headline-sm text-on-surface">Crop Health Index (NDVI)</h2>
            <Activity className="text-primary" size={20} />
          </div>
          <div className="space-y-6 py-2">
            <HealthIndexRow label="Sector A" crop="Winter Wheat" value={0.88} />
            <HealthIndexRow label="Sector B" crop="Soybeans" value={0.72} color="dim" />
            <HealthIndexRow label="Sector C" crop="Fallow" value={0.30} color="outline" />
            <HealthIndexRow label="Sector D" crop="Corn" value={0.85} />
          </div>
        </motion.article>
      </div>
    </div>
  );
}

function HealthIndexRow({ label, crop, value, color }: any) {
  const barColor = color === 'dim' ? 'bg-primary-fixed-dim' : color === 'outline' ? 'bg-surface-variant' : 'bg-primary';
  const textColor = color === 'outline' ? 'text-on-surface-variant' : 'text-primary';

  return (
    <div className="flex items-center gap-4">
      <div className="w-28 shrink-0 text-right">
        <p className="label-sm text-on-surface font-black uppercase tracking-tighter leading-tight">{label}</p>
        <p className="text-[10px] text-on-surface-variant font-medium">{crop}</p>
      </div>
      <div className="flex-1 h-9 bg-surface-container rounded-xl border border-outline-variant overflow-hidden flex items-center px-1.5">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${value * 100}%` }}
          className={`h-6 rounded-lg ${barColor} relative shadow-sm`}
        >
          {color === 'dim' && <div className="absolute right-0 top-0 bottom-0 w-1.5 bg-on-primary-container rounded-r-lg" />}
        </motion.div>
      </div>
      <span className={`w-12 text-right label-caps font-black text-xs ${textColor}`}>
        {value.toFixed(2)}
      </span>
    </div>
  );
}

function SoilMetricCard({ title, progress, label, color, dotColor, subtext, trend }: any) {
  const size = 110;
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="bg-white rounded-[24px] p-5 shadow-sm border border-stone-100 flex flex-col relative items-center hover:shadow-md transition-shadow">
      <div className="w-full flex justify-between items-center mb-4">
        <h3 className="font-semibold text-stone-700 text-[15px]">{title}</h3>
        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: dotColor || color }} />
      </div>
      
      <div className="relative flex items-center justify-center my-2 transition-transform hover:scale-105" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#f0f1f4"
            strokeWidth={strokeWidth}
            fill="none"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-2xl font-bold tracking-tight text-stone-900">{label}</span>
        </div>
      </div>
      
      <div className="mt-4 flex items-center gap-1.5 text-stone-500 text-[14px] font-medium whitespace-nowrap">
        {trend && <span className="font-bold">{trend}</span>}
        <span>{subtext}</span>
      </div>
    </div>
  );
}
