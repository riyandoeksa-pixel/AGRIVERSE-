import React, { useState, useEffect, useRef } from 'react';
import { 
  Droplets, 
  Thermometer, 
  Cloud, 
  Plus, 
  MoreVertical, 
  ArrowUp, 
  MoveHorizontal,
  Activity,
  History,
  Settings2,
  Bell,
  Cpu,
  Wifi,
  ChevronRight,
  TrendingUp,
  AlertCircle,
  MapPin,
  ChevronDown,
  X,
  Battery,
  Calendar,
  Layers,
  Database
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import SensorAlertSettings from './SensorAlertSettings';
import WeatherForecast from './WeatherForecast';
import GlobalClimateMap from './GlobalClimateMap';
import { db, auth } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { SECTORS } from '../constants';
import { handleFirestoreError, OperationType } from '../lib/firebase';

const data = [
  { time: '00:00', moisture: 40, temp: 22 },
  { time: '04:00', moisture: 42, temp: 20 },
  { time: '08:00', moisture: 41, temp: 24 },
  { time: '12:00', moisture: 43, temp: 28 },
  { time: '16:00', moisture: 42.5, temp: 27 },
  { time: '20:00', moisture: 42.8, temp: 25 },
  { time: 'Now', moisture: 42.5, temp: 24 },
];

export default function Monitoring() {
  const [selectedSector, setSelectedSector] = useState(SECTORS[0]);
  const [isAlertSettingsOpen, setIsAlertSettingsOpen] = useState(false);
  const [liveData, setLiveData] = useState<{moisture: number, temp: number, humidity: number}>({
    moisture: 42.5,
    temp: 28.4,
    humidity: 65.0
  });
  const [chartData, setChartData] = useState(data);
  const [telemetry, setTelemetry] = useState<any[]>([]);
  const [selectedSensorId, setSelectedSensorId] = useState<string | null>(null);
  const streamRef = useRef<HTMLDivElement>(null);

  const activeSensors = [
    { id: 'SEN-A1', type: 'Moisture', status: 'Active', battery: '88%', lastSeen: '2m ago' },
    { id: 'SEN-B2', type: 'Temperature', status: 'Warning', battery: '12%', lastSeen: '5m ago' },
    { id: 'SEN-C3', type: 'Humidity', status: 'Active', battery: '94%', lastSeen: 'Just now' },
    { id: 'SEN-D4', type: 'Light', status: 'Maintenance', battery: 'N/A', lastSeen: '1h ago' },
  ];

  const selectedSensorDetails = activeSensors.find(s => s.id === selectedSensorId);

  // Fetch User Preference
  useEffect(() => {
    async function fetchPreference() {
      if (!auth.currentUser) return;
      try {
        const docRef = doc(db, 'profiles', auth.currentUser.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const prefId = docSnap.data().preferredSectorId;
          const found = SECTORS.find(s => s.id === prefId);
          if (found) setSelectedSector(found);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `profiles/${auth.currentUser.uid}`);
      }
    }
    fetchPreference();
  }, []);

  // Simulation Hook
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveData(prev => {
        const newMoisture = Math.max(25, Math.min(75, prev.moisture + (Math.random() - 0.5) * 1.2));
        const newTemp = Math.max(26, Math.min(35, prev.temp + (Math.random() - 0.5) * 0.4));
        const newHumidity = Math.max(60, Math.min(98, prev.humidity + (Math.random() - 0.5) * 1.5));
        
        // Add to telemetry log
        const timestamp = new Date().toLocaleTimeString('en-GB', { hour12: false });
        const rssi = -(Math.floor(Math.random() * 20 + 40));
        const log = {
          id: Math.random().toString(),
          timestamp,
          deviceId: selectedSector.id,
          rssi,
          humidity: newHumidity.toFixed(1),
          status: newHumidity > 85 ? 'warning' : 'optimal'
        };
        setTelemetry(t => [...t.slice(-20), log]);

        return {
          moisture: Number(newMoisture.toFixed(1)),
          temp: Number(newTemp.toFixed(1)),
          humidity: Number(newHumidity.toFixed(1))
        };
      });
    }, 2500);

    return () => clearInterval(interval);
  }, [selectedSector]);

  // Update chart data occasionally to simulate drift
  useEffect(() => {
    const chartInterval = setInterval(() => {
      setChartData(prev => {
        const newEntry = {
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          moisture: liveData.moisture,
          temp: liveData.temp
        };
        return [...prev.slice(1), newEntry];
      });
    }, 10000);
    return () => clearInterval(chartInterval);
  }, [liveData]);

  const getDistrictAdvice = () => {
    if (selectedSector.region === 'Singapore') {
      if (selectedSector.id.includes('KRANJI')) return 'Optimal moisture target set for leafy greens & vertical crops.';
      if (selectedSector.id.includes('LIM')) return 'Active monitoring of tropical humidity variance advised.';
      if (selectedSector.id.includes('SOUTH')) return 'Urban canopy ventilation active (+1.2°C ambient shift).';
    }
    if (selectedSector.region === 'Indonesia') {
      if (selectedSector.id.includes('CIW')) return 'High altitude detected. Adjusting frost prevention thresholds.';
      if (selectedSector.id.includes('LEMB')) return 'Volcanic soil mineralization optimal; increase phosphorus monitoring.';
      if (selectedSector.id.includes('BALI')) return 'Subak irrigation cycle: Inflow expected within 48 hours.';
    }
    if (selectedSector.region === 'USA') {
      if (selectedSector.id.includes('CENT')) return 'Drought stress detected in upper soil profile. Heavy irrigation needed.';
      if (selectedSector.id.includes('CALI')) return 'Heat wave advisory: Transpiration rate is exceeding replenishment.';
      if (selectedSector.id.includes('NAPA')) return 'Soil moisture gradient indicates perfect terroir stress for sugar content.';
    }
    return 'Stable monitoring conditions across ASEAN cluster.';
  };

  // Auto-scroll telemetry
  useEffect(() => {
    if (streamRef.current) {
      streamRef.current.scrollTop = streamRef.current.scrollHeight;
    }
  }, [telemetry]);

  return (
    <div className="space-y-6">
      {/* Sensor Alert Settings Modal */}
      <SensorAlertSettings 
        isOpen={isAlertSettingsOpen} 
        onClose={() => setIsAlertSettingsOpen(false)} 
      />

      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <h1 className="headline-lg text-on-background">Climate Intelligence</h1>
            <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 rounded-full border border-emerald-500/20">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
              <span className="label-caps text-[9px] text-emerald-700 tracking-widest uppercase">Live Nodes</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4 mt-2">
            <div className="relative group/loc">
              <button className="flex items-center gap-2 bg-white border border-outline-variant px-4 py-2 rounded-xl transition-all hover:border-primary/40 shadow-sm">
                <MapPin size={16} className="text-primary" />
                <div className="text-left">
                  <p className="label-caps text-[8px] text-on-surface-variant leading-none">{selectedSector.region.toUpperCase()} CLUSTER</p>
                  <p className="text-sm font-black text-primary">{selectedSector.name}</p>
                </div>
                <ChevronDown size={14} className="text-stone-400 ml-1 group-hover/loc:rotate-180 transition-transform" />
              </button>
              
              <div className="absolute top-full left-0 mt-2 w-64 bg-white border border-outline-variant rounded-2xl shadow-2xl opacity-0 translate-y-2 pointer-events-none group-hover/loc:opacity-100 group-hover/loc:translate-y-0 group-hover/loc:pointer-events-auto transition-all z-[110] overflow-hidden">
                <div className="p-3 bg-stone-50 border-b border-stone-100">
                  <p className="label-caps text-[9px] text-stone-500 font-black">GLOBAL CLUSTER NODES</p>
                </div>
                <div className="max-h-[300px] overflow-y-auto scrollbar-hide">
                  {['Singapore', 'Indonesia', 'USA'].map(region => (
                    <div key={region} className="p-1 border-b border-stone-50 last:border-0">
                      <div className="px-3 py-2">
                        <span className="text-[10px] font-black text-stone-300 uppercase tracking-widest">{region}</span>
                      </div>
                      {SECTORS.filter(s => s.region === region).map(sector => (
                        <button 
                          key={sector.id}
                          onClick={() => setSelectedSector(sector)}
                          className={`w-full text-left p-3 rounded-xl transition-all flex items-center justify-between group/item ${selectedSector.id === sector.id ? 'bg-primary/5 border border-primary/10' : 'hover:bg-stone-50'}`}
                        >
                          <div>
                            <p className={`text-xs font-black ${selectedSector.id === sector.id ? 'text-primary' : 'text-on-surface'}`}>{sector.name}</p>
                            <p className="text-[10px] text-stone-400 mt-0.5">{sector.id}</p>
                          </div>
                          {selectedSector.id === sector.id && <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="hidden sm:flex items-center gap-3 bg-primary/[0.03] border border-primary/10 px-4 py-2 rounded-xl">
               <div className="text-left">
                  <p className="label-caps text-[8px] text-primary/60 leading-none">DATUM REFERENCE</p>
                  <p className="text-[11px] font-mono font-bold text-primary tracking-tight">{selectedSector.coords}</p>
               </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsAlertSettingsOpen(true)}
            className="p-2.5 bg-white border border-outline-variant rounded-xl text-on-surface-variant hover:text-primary hover:border-primary/20 transition-all shadow-sm relative group"
          >
            <Bell size={20} />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-error rounded-full border-2 border-white"></span>
          </button>
          <button className="bg-primary text-white label-caps px-4 py-2.5 rounded-xl flex items-center gap-2 hover:bg-primary-container transition-all shadow-md shadow-primary/20">
            <Plus size={18} />
            <span className="hidden sm:inline">Add Device</span>
          </button>
        </div>
      </div>

      {/* Location Insight Panel */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="agri-card !p-4 bg-primary/5 border-primary/10 flex items-center gap-6 overflow-hidden relative"
      >
        <div className="absolute right-0 top-0 h-full w-1/3 pointer-events-none overflow-hidden opacity-20">
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border-[1px] border-primary rounded-full animate-ping duration-1000"></div>
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border-[1px] border-primary rounded-full"></div>
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 border-[2px] border-dashed border-primary rounded-full opacity-30 animate-spin-slow"></div>
        </div>
        
        <div className="flex items-center gap-4 shrink-0">
          <div className="w-12 h-12 bg-primary text-white rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20">
            <Wifi size={24} className="animate-pulse" />
          </div>
          <div className="flex flex-col">
            <span className="label-caps text-[9px] text-primary leading-none">CLUSTER STATUS</span>
            <span className="text-sm font-black text-on-surface uppercase tracking-tight">Sync Established</span>
          </div>
        </div>
        
        <div className="h-10 w-px bg-primary/10"></div>
        
        <div className="flex-1 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
           <span className="text-xs font-bold text-on-surface-variant flex items-center gap-2">
             <AlertCircle size={14} className="text-secondary" />
             Strategic Insight:
           </span>
           <span className="text-xs font-bold text-primary italic">
             "{getDistrictAdvice()}"
           </span>
        </div>
      </motion.div>

      {/* Metric Cards Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricCard 
          icon={<Droplets size={20} />} 
          label="SOIL MOISTURE" 
          value={liveData.moisture} 
          unit="%" 
          sector={selectedSector.name} 
          trend="+1.2%" 
          color="primary" 
          status={selectedSector.status}
          live={true}
        />
        <MetricCard 
          icon={<Thermometer size={20} />} 
          label="TEMPERATURE" 
          value={liveData.temp} 
          unit="°C" 
          sector="Canopy Avg" 
          trend={liveData.temp > 30 ? "+4.2°" : "+2.1°"} 
          color={liveData.temp > 32 ? "orange" : "amber"} 
          status={liveData.temp > 32 ? "Crisis" : "Elevated"}
          live={true}
        />
        <MetricCard 
          icon={<Cloud size={20} />} 
          label="AMBIENT HUMIDITY" 
          value={liveData.humidity} 
          unit="%" 
          sector="Macro-climate" 
          trend="0.0%" 
          color="primary" 
          status="Stable"
          live={true}
        />
      </div>

      <WeatherForecast coords={selectedSector.coords} />

      <GlobalClimateMap />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Graph Section */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="agri-card !p-0 lg:col-span-2 overflow-hidden"
        >
          <div className="p-4 border-b border-outline-variant flex justify-between items-center bg-stone-50/50">
            <div className="flex items-center gap-3">
              <Activity className="text-primary" size={20} />
              <h2 className="headline-sm text-on-background">Telemetry Trends</h2>
            </div>
            <div className="flex bg-surface-container rounded-lg p-1">
              <button className="px-3 py-1 rounded-md bg-white text-primary label-caps text-[10px] shadow-sm">1D</button>
              <button className="px-3 py-1 rounded-md text-on-surface-variant label-caps text-[10px] hover:bg-surface-variant transition-colors">1W</button>
              <button className="px-3 py-1 rounded-md text-on-surface-variant label-caps text-[10px] hover:bg-surface-variant transition-colors">1M</button>
            </div>
          </div>
          <div className="p-6 h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorMoisture" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#012d1d" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#012d1d" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edeeed" />
                <XAxis 
                  dataKey="time" 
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
                  contentStyle={{ 
                    borderRadius: '12px', 
                    border: '1px solid #c1c8c2', 
                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                    fontSize: '12px'
                  }} 
                />
                <Area 
                  type="monotone" 
                  dataKey="moisture" 
                  stroke="#012d1d" 
                  strokeWidth={3} 
                  fillOpacity={1} 
                  fill="url(#colorMoisture)" 
                  animationDuration={1500}
                />
                <Area 
                  type="monotone" 
                  dataKey="temp" 
                  stroke="#a5d0b9" 
                  strokeWidth={2} 
                  strokeDasharray="4 4" 
                  fill="none" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Live System Log */}
        <div className="agri-card !p-0 flex flex-col h-full overflow-hidden">
          <div className="p-4 border-b border-outline-variant bg-stone-900 flex justify-between items-center">
            <div className="flex items-center gap-3 text-white">
              <Cpu size={16} className="text-secondary" />
              <h3 className="label-caps text-[11px] font-black tracking-widest">LIVE DATA STREAM</h3>
            </div>
            <Wifi size={14} className="text-secondary animate-pulse" />
          </div>
          <div 
            ref={streamRef}
            className="flex-1 p-4 font-mono text-[9px] bg-stone-950 text-emerald-500 overflow-y-auto space-y-2 max-h-[320px] lg:max-h-none scrollbar-hide"
          >
            <AnimatePresence>
              {telemetry.length === 0 && (
                <div className="opacity-40 animate-pulse font-mono text-emerald-500 text-[9px] p-2">Initializing connection to Sector Alpha...</div>
              )}
              {telemetry.map((log) => (
                <motion.div 
                  key={log.id} 
                  initial={{ opacity: 0, x: -10 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  exit={{ opacity: 0 }}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-2.5 rounded-xl bg-stone-900 border border-stone-800 shrink-0 gap-2 font-sans"
                >
                  <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 justify-between sm:justify-start">
                    <span className="text-stone-500 text-[10px] tabular-nums font-mono">{log.timestamp}</span>
                    <span className="text-[10px] text-stone-400 font-black truncate max-w-[100px]">{log.deviceId}</span>
                  </div>
                  
                  <div className="flex flex-1 items-center gap-4 justify-between sm:justify-end">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-md bg-stone-800 flex items-center justify-center">
                        <Wifi size={10} className={log.rssi > -50 ? "text-emerald-500" : "text-amber-500"} />
                      </div>
                      <span className="text-stone-300 font-mono text-[10px] font-bold">{log.rssi} dBm</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-md bg-stone-800 flex items-center justify-center">
                        <Cloud size={10} className="text-blue-400" />
                      </div>
                      <span className="text-stone-300 font-mono text-[10px] font-bold">{log.humidity}%</span>
                    </div>
                    
                    <div className={`w-2 h-2 rounded-full shrink-0 ml-1 ${log.status === 'optimal' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)] animate-pulse'}`}></div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <div className="p-3 border-t border-stone-800 bg-stone-900 flex items-center justify-between">
            <span className="text-[8px] font-black text-stone-500 uppercase tracking-widest flex items-center gap-1">
              <TrendingUp size={10} />
              Bandwidth: 14.2 kb/s
            </span>
            <div className="flex gap-1.5">
               <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
               <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
               <div className="w-1.5 h-1.5 rounded-full bg-stone-700 animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Devices Table */}
      <div className="agri-card">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
             <History className="text-primary" size={20} />
             <h2 className="headline-sm text-on-background">Recent Device Activity</h2>
          </div>
          <button className="text-on-surface-variant hover:text-primary transition-colors">
            <Settings2 size={18} />
          </button>
        </div>
        <div className="overflow-x-auto -mx-6 px-6">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-outline-variant">
                <th className="py-3 label-caps text-on-surface-variant text-[10px]">DEVICE ID</th>
                <th className="py-3 label-caps text-on-surface-variant text-[10px]">TYPE</th>
                <th className="py-3 label-caps text-on-surface-variant text-[10px]">BATTERY</th>
                <th className="py-3 label-caps text-on-surface-variant text-[10px]">LAST SYNC</th>
                <th className="py-3 label-caps text-on-surface-variant text-[10px]">STATUS</th>
                <th className="py-3 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container">
              {activeSensors.map(sensor => (
                <DeviceRow 
                  key={sensor.id}
                  id={`${sensor.id}-001`}
                  type={sensor.type}
                  battery={sensor.battery}
                  sync={sensor.lastSeen}
                  status={sensor.status}
                  onDetails={() => setSelectedSensorId(sensor.id)}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {selectedSensorId && selectedSensorDetails && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedSensorId(null)}
              className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-lg rounded-[2rem] shadow-2xl relative overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-outline-variant flex justify-between items-center bg-stone-50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center">
                    <Cpu size={20} />
                  </div>
                  <div>
                    <h2 className="headline-sm text-on-background">Device Intelligence</h2>
                    <p className="label-caps text-[9px] text-on-surface-variant font-black">NODE: {selectedSensorDetails.id}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedSensorId(null)}
                  className="p-2 hover:bg-stone-200 rounded-full transition-colors"
                >
                  <X size={20} className="text-on-surface-variant" />
                </button>
              </div>

              <div className="p-8 space-y-8">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-stone-50 p-4 rounded-2xl border border-stone-100 flex flex-col gap-1">
                    <span className="flex items-center gap-1.5 label-caps text-[8px] text-on-surface-variant mb-1">
                      <Layers size={10} /> SENSOR TYPE
                    </span>
                    <span className="text-lg font-black text-primary">{selectedSensorDetails.type}</span>
                  </div>
                  <div className="bg-stone-50 p-4 rounded-2xl border border-stone-100 flex flex-col gap-1">
                    <span className="flex items-center gap-1.5 label-caps text-[8px] text-on-surface-variant mb-1">
                      <Battery size={10} /> POWER SOURCE
                    </span>
                    <span className="text-lg font-black text-on-surface">{selectedSensorDetails.battery}</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="label-caps text-[10px] text-on-surface-variant font-black tracking-[0.2em]">Deployment Metadata</h3>
                  <div className="space-y-3">
                    <MetadataRow icon={<MapPin size={14} />} label="Coordinates" value={selectedSector.coords} />
                    <MetadataRow icon={<Database size={14} />} label="Firmware" value="v2.4.1-stable" />
                    <MetadataRow icon={<Calendar size={14} />} label="Installed" value="14 Oct 2025" />
                    <MetadataRow icon={<Wifi size={14} />} label="Signal" value="-62 dBm" />
                  </div>
                </div>

                <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl flex items-start gap-4">
                  <div className="w-8 h-8 bg-emerald-500 text-white rounded-lg flex items-center justify-center shrink-0">
                    <Activity size={18} />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-emerald-900 uppercase tracking-tight">Active Pulse Monitoring</p>
                    <p className="text-xs text-emerald-700/80 mt-0.5 leading-relaxed">
                      This node is operating within optimal parameters. No drift detected in the last 72 hours of telemetry.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-stone-50 border-t border-outline-variant flex gap-3">
                <button 
                  onClick={() => setSelectedSensorId(null)}
                  className="flex-1 label-caps text-[10px] font-black tracking-widest py-3 border border-outline-variant rounded-xl text-on-surface-variant hover:bg-white transition-all active:scale-95"
                >
                  CLOSE
                </button>
                <button className="flex-1 bg-primary text-white label-caps text-[10px] font-black tracking-widest py-3 rounded-xl shadow-lg shadow-primary/20 hover:bg-primary-container transition-all active:scale-95">
                  REBOOT NODE
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MetricCard({ icon, label, value, unit, sector, trend, color, status, live }: any) {
  const accentColor = color === 'orange' ? 'bg-orange-600' : color === 'amber' ? 'bg-amber-600' : 'bg-primary';
  const statusBg = color === 'orange' ? 'bg-orange-100 text-orange-900 border border-orange-200' : color === 'amber' ? 'bg-secondary-container text-on-secondary-container' : 'bg-primary-fixed text-on-primary-fixed';

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-5 flex flex-col gap-4 relative overflow-hidden group hover:shadow-lg transition-all"
    >
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${accentColor}`}></div>
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-2 text-on-surface-variant">
          <span className="text-primary">{icon}</span>
          <div className="flex flex-col">
            <span className="label-caps text-[10px] text-on-surface-variant">{label}</span>
            {live && <span className="text-[8px] font-black text-primary animate-pulse uppercase tracking-[0.2em] -mt-0.5">LIVE STREAMING</span>}
          </div>
        </div>
        <span className={`${statusBg} font-black text-[9px] px-2 py-0.5 rounded-full uppercase tracking-tighter`}>
          {status}
        </span>
      </div>
      <div>
        <span className="data-display text-on-background tabular-nums">{value}</span>
        <span className="body-md text-on-surface-variant ml-1">{unit}</span>
      </div>
      <div className="flex justify-between items-center mt-auto pt-3 border-t border-outline-variant">
        <span className="label-sm text-on-surface-variant opacity-70 flex items-center gap-1">
          <div className="w-1 h-1 rounded-full bg-stone-300"></div>
          {sector}
        </span>
        <span className="label-sm text-on-surface-variant flex items-center gap-0.5 font-black">
          {trend.startsWith('+') ? <ArrowUp size={12} className="text-primary" /> : <MoveHorizontal size={12} />} 
          {trend}
        </span>
      </div>
    </motion.div>
  );
}

function MetadataRow({ icon, label, value }: any) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-stone-50 last:border-0 group/row">
      <div className="flex items-center gap-3">
        <div className="text-primary/60 group-hover/row:text-primary transition-colors">{icon}</div>
        <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">{label}</span>
      </div>
      <span className="text-xs font-black text-on-surface">{value}</span>
    </div>
  );
}

function DeviceRow({ id, type, battery, sync, status, onDetails }: any) {
  const statusColor = status === 'Active' ? 'text-primary' : status === 'Warning' ? 'text-amber-600' : 'text-on-surface-variant';
  const statusBg = status === 'Active' ? 'bg-primary/10' : status === 'Warning' ? 'bg-amber-100' : 'bg-surface-container';

  return (
    <tr className="group hover:bg-surface-container-low transition-colors">
      <td className="py-4 font-bold text-on-surface text-sm">{id}</td>
      <td className="py-4 text-sm text-on-surface-variant">{type}</td>
      <td className="py-4">
        <div className="flex items-center gap-2">
          {battery !== 'N/A' ? (
            <>
              <div className="w-10 h-1.5 bg-surface-container rounded-full overflow-hidden">
                <div className={`h-full ${parseInt(battery) < 20 ? 'bg-error' : 'bg-primary'}`} style={{ width: battery }}></div>
              </div>
              <span className="text-[10px] font-bold text-on-surface-variant">{battery}</span>
            </>
          ) : (
            <span className="text-[10px] font-bold text-stone-300">WIRELESS</span>
          )}
        </div>
      </td>
      <td className="py-4 text-xs text-on-surface-variant">{sync}</td>
      <td className="py-4">
        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${statusBg} ${statusColor}`}>
          {status}
        </span>
      </td>
      <td className="py-4 text-right">
        <button 
          onClick={onDetails}
          className="p-1.5 text-on-surface-variant hover:text-primary rounded-lg transition-colors"
        >
          <MoreVertical size={16} />
        </button>
      </td>
    </tr>
  );
}

// Simple Polyfill if needed (not needed for Droplets)
