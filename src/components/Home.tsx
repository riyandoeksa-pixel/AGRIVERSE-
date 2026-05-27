import React, { useState } from 'react';
import { 
  AlertTriangle, 
  CloudSun, 
  Droplets, 
  Sparkles, 
  Bug, 
  Sprout, 
  ArrowUpRight, 
  Sun, 
  Wind, 
  Waves,
  Zap,
  CheckCircle2,
  RefreshCw,
  Loader2,
  LayoutDashboard,
  Activity,
  ShoppingCart,
  Users,
  ScanLine
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { View } from '../types';

interface HomeProps {
  onNavigate: (view: View) => void;
}

export default function Home({ onNavigate }: HomeProps) {
  const [showAlert, setShowAlert] = useState(true);
  const [isOverriding, setIsOverriding] = useState(false);
  const [role, setRole] = useState<'farmer' | 'buyer' | 'distributor' | 'researcher'>('farmer');

  const handleDismiss = () => {
    setShowAlert(false);
  };

  const handleOverride = () => {
    setIsOverriding(true);
    setTimeout(() => {
      setShowAlert(false);
      setIsOverriding(false);
    }, 2000); // Simulate override action
  };

  return (
    <div className="space-y-6">
      {/* Role Selector (Demo Tool) */}
      <div className="flex items-center justify-between bg-surface-container-low p-3 rounded-xl border border-surface-variant">
        <div className="flex items-center gap-2 w-full justify-between sm:justify-start">
           <div className="flex gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0 hide-scrollbar">
             <button onClick={() => setRole('farmer')} className={`px-3 py-1 text-xs rounded-lg font-bold transition-all whitespace-nowrap ${role === 'farmer' ? 'bg-primary text-white' : 'bg-transparent text-on-surface-variant hover:bg-surface-variant'}`}>Farmer</button>
             <button onClick={() => setRole('buyer')} className={`px-3 py-1 text-xs rounded-lg font-bold transition-all whitespace-nowrap ${role === 'buyer' ? 'bg-primary text-white' : 'bg-transparent text-on-surface-variant hover:bg-surface-variant'}`}>Buyer</button>
             <button onClick={() => setRole('distributor')} className={`px-3 py-1 text-xs rounded-lg font-bold transition-all whitespace-nowrap ${role === 'distributor' ? 'bg-primary text-white' : 'bg-transparent text-on-surface-variant hover:bg-surface-variant'}`}>Distributor</button>
             <button onClick={() => setRole('researcher')} className={`px-3 py-1 text-xs rounded-lg font-bold transition-all whitespace-nowrap ${role === 'researcher' ? 'bg-primary text-white' : 'bg-transparent text-on-surface-variant hover:bg-surface-variant'}`}>Researcher</button>
           </div>
        </div>
      </div>

      {/* Alert Banner */}
      <AnimatePresence>
        {showAlert && (
          <motion.div 
            initial={{ opacity: 0, y: -20, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -20, height: 0, overflow: 'hidden' }}
            className={`p-4 rounded-2xl border flex items-start gap-4 shadow-sm ${
              role === 'farmer' ? 'bg-error-container text-on-error-container border-error/20' : 
              role === 'buyer' ? 'bg-emerald-50 text-emerald-900 border-emerald-200' :
              role === 'distributor' ? 'bg-blue-50 text-blue-900 border-blue-200' :
              'bg-amber-50 text-amber-900 border-amber-200'
            }`}
          >
            <div className="p-2 bg-white/40 rounded-xl shrink-0">
              {role === 'farmer' && <AlertTriangle className="text-error" size={24} />}
              {role === 'buyer' && <ShoppingCart className="text-emerald-600" size={24} />}
              {role === 'distributor' && <Activity className="text-blue-600" size={24} />}
              {role === 'researcher' && <AlertTriangle className="text-amber-600" size={24} />}
            </div>
            <div className="flex-1">
              {role === 'farmer' && (
                <>
                  <h3 className="headline-sm text-lg leading-6">Irrigation Alert: Sector 4</h3>
                  <p className="body-md text-sm opacity-90 mt-1">
                    Soil moisture below critical threshold (12%). Scheduled irrigation failed.
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button 
                      onClick={handleOverride}
                      disabled={isOverriding}
                      className="bg-error text-white flex items-center gap-2 px-4 py-1.5 rounded-lg label-caps text-[10px] hover:bg-error/90 active:scale-95 transition-all disabled:opacity-75 disabled:active:scale-100"
                    >
                      {isOverriding ? <><Loader2 size={12} className="animate-spin" /> OVERRIDING PUMP...</> : 'OVERRIDE PUMP'}
                    </button>
                    <button 
                      onClick={handleDismiss}
                      disabled={isOverriding}
                      className="bg-white/50 text-on-error-container px-4 py-1.5 rounded-lg label-caps text-[10px] hover:bg-white/70 transition-all disabled:opacity-50"
                    >
                      DISMISS
                    </button>
                  </div>
                </>
              )}
              {role === 'buyer' && (
                <>
                  <h3 className="headline-sm text-lg leading-6 font-bold text-emerald-800">Fresh Harvest Available</h3>
                  <p className="body-md text-sm opacity-90 mt-1 text-emerald-700">
                    Sector 1 Organic Corn is now ready for purchase. Top 10% quality rating.
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button onClick={() => onNavigate('marketplace')} className="bg-emerald-600 text-white flex items-center gap-2 px-4 py-1.5 rounded-lg label-caps text-[10px] hover:bg-emerald-700 active:scale-95 transition-all">
                      VIEW MARKETPLACE
                    </button>
                    <button onClick={handleDismiss} className="bg-white/50 text-emerald-800 px-4 py-1.5 rounded-lg label-caps text-[10px] hover:bg-white/70 transition-all">
                      DISMISS
                    </button>
                  </div>
                </>
              )}
              {role === 'distributor' && (
                <>
                  <h3 className="headline-sm text-lg leading-6 font-bold text-blue-800">Logistics Alert</h3>
                  <p className="body-md text-sm opacity-90 mt-1 text-blue-700">
                    Route 24 (North Valley) is currently experiencing slight delays due to localized rainfall.
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button onClick={handleDismiss} className="bg-blue-600 text-white flex items-center gap-2 px-4 py-1.5 rounded-lg label-caps text-[10px] hover:bg-blue-700 active:scale-95 transition-all">
                      ACKNOWLEDGE
                    </button>
                  </div>
                </>
              )}
               {role === 'researcher' && (
                <>
                  <h3 className="headline-sm text-lg leading-6 font-bold text-amber-800">Geospatial Data Anomaly</h3>
                  <p className="body-md text-sm opacity-90 mt-1 text-amber-900">
                    Unusual pH spike detected in Sector 4 (6.1 to 7.8 in 48 hours). Manual verification recommended.
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button onClick={() => onNavigate('stats')} className="bg-amber-600 text-white flex items-center gap-2 px-4 py-1.5 rounded-lg label-caps text-[10px] hover:bg-amber-700 active:scale-95 transition-all">
                      VIEW SENSOR DATA
                    </button>
                    <button onClick={handleDismiss} className="bg-white/50 text-amber-900 px-4 py-1.5 rounded-lg label-caps text-[10px] hover:bg-white/70 transition-all">
                      DISMISS
                    </button>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bento Grid Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Weather Summary (Spans 2 cols on lg) */}
        {(role === 'farmer' || role === 'researcher' || role === 'distributor') && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={`${(role === 'distributor' || role === 'researcher') ? 'lg:col-span-3' : 'lg:col-span-2'} agri-card`}
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="headline-sm text-primary">Local Weather</h2>
            <span className="label-caps text-on-surface-variant">UPDATED 5M AGO</span>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-8">
            <div className="text-center">
              <CloudSun size={64} className="text-primary mx-auto mb-2" />
              <div className="data-display text-primary leading-none">24°C</div>
              <div className="label-sm text-on-surface-variant mt-1 uppercase">H: 28° L: 16°</div>
            </div>
            <div className="flex-1 grid grid-cols-2 gap-3 w-full">
              <div className="bg-surface-container-low p-3 rounded-xl border border-surface-variant">
                <div className="label-sm text-on-surface-variant mb-1 uppercase tracking-wider">PRECIPITATION</div>
                <div className="font-bold text-primary">15%</div>
              </div>
              <div className="bg-surface-container-low p-3 rounded-xl border border-surface-variant">
                <div className="label-sm text-on-surface-variant mb-1 uppercase tracking-wider">WIND</div>
                <div className="font-bold text-primary">12 km/h NE</div>
              </div>
              <div className="bg-surface-container-low p-3 rounded-xl border border-surface-variant">
                <div className="label-sm text-on-surface-variant mb-1 uppercase tracking-wider">HUMIDITY</div>
                <div className="font-bold text-primary">65%</div>
              </div>
              <div className="bg-surface-container-low p-3 rounded-xl border border-surface-variant">
                <div className="label-sm text-on-surface-variant mb-1 uppercase tracking-wider">UV INDEX</div>
                <div className="font-bold text-primary">Moderate</div>
              </div>
            </div>
          </div>
        </motion.div>
        )}

        {role === 'buyer' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-3 agri-card"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="headline-sm text-primary">Live Commodity Prices</h2>
            <button onClick={() => onNavigate('marketplace')} className="label-caps text-primary border border-primary/20 px-4 py-1.5 rounded-full hover:bg-primary/5 transition-all">VIEW ALL</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
             <div className="bg-surface-container-low p-4 rounded-xl border border-surface-variant">
                <div className="text-on-surface-variant font-bold text-sm mb-2">Organic Corn</div>
                <div className="text-2xl font-black text-on-surface mb-1">$340 <span className="text-sm text-emerald-600">/ton</span></div>
                <div className="text-xs font-bold text-emerald-600 flex items-center gap-1"><ArrowUpRight size={14} /> +2.4% this week</div>
             </div>
             <div className="bg-surface-container-low p-4 rounded-xl border border-surface-variant">
                <div className="text-on-surface-variant font-bold text-sm mb-2">Soybeans</div>
                <div className="text-2xl font-black text-on-surface mb-1">$510 <span className="text-sm text-emerald-600">/ton</span></div>
                <div className="text-xs font-bold text-emerald-600 flex items-center gap-1"><ArrowUpRight size={14} /> +1.1% this week</div>
             </div>
             <div className="bg-surface-container-low p-4 rounded-xl border border-surface-variant">
                <div className="text-on-surface-variant font-bold text-sm mb-2">Wheat (Premium)</div>
                <div className="text-2xl font-black text-on-surface mb-1">$280 <span className="text-sm text-error">/ton</span></div>
                <div className="text-xs font-bold text-error flex items-center gap-1"><ArrowUpRight size={14} className="rotate-90" /> -0.5% this week</div>
             </div>
          </div>
        </motion.div>
        )}

        {/* Distributor Content */}
        {role === 'distributor' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="lg:col-span-3 agri-card"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="headline-sm text-primary">Fleet & Deliveries</h2>
            <button className="label-caps text-primary border border-primary/20 px-4 py-1.5 rounded-full hover:bg-primary/5 transition-all">MANAGE FLEET</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
             <div className="bg-surface-container-low p-4 rounded-xl border border-surface-variant flex flex-col justify-between">
                <div>
                  <div className="text-on-surface-variant font-bold text-sm mb-1 uppercase tracking-wider">Active Routes</div>
                  <div className="text-3xl font-black text-on-surface mb-2">12 <span className="text-sm font-medium text-on-surface-variant">/ 15</span></div>
                </div>
                <div className="text-xs font-bold text-emerald-600 flex items-center gap-1"><CheckCircle2 size={14} /> All on schedule</div>
             </div>
             <div className="bg-surface-container-low p-4 rounded-xl border border-surface-variant flex flex-col justify-between">
                <div>
                  <div className="text-on-surface-variant font-bold text-sm mb-1 uppercase tracking-wider">Total Volume</div>
                  <div className="text-3xl font-black text-on-surface mb-2">48 <span className="text-sm font-medium text-on-surface-variant">tons</span></div>
                </div>
                <div className="text-xs font-bold text-blue-600 flex items-center gap-1"><Zap size={14} /> +15% vs last month</div>
             </div>
             <div className="bg-surface-container-low p-4 rounded-xl border border-surface-variant flex flex-col justify-between">
                <div>
                  <div className="text-on-surface-variant font-bold text-sm mb-1 uppercase tracking-wider">Pending Pickups</div>
                  <div className="text-3xl font-black text-on-surface mb-2">4</div>
                </div>
                <div className="text-xs font-bold text-amber-600 flex items-center gap-1"><AlertTriangle size={14} /> Requires attention</div>
             </div>
          </div>
        </motion.div>
        )}

        {/* Researcher Content */}
        {role === 'researcher' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="lg:col-span-3 agri-card"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="headline-sm text-primary">Active Field Studies</h2>
            <button className="label-caps text-primary border border-primary/20 px-4 py-1.5 rounded-full hover:bg-primary/5 transition-all">VIEW ALL DATA</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-surface-container-low p-4 rounded-xl border border-surface-variant">
              <div className="flex gap-2 items-center mb-2">
                <span className="p-1 bg-primary/10 text-primary rounded-md"><Sparkles size={16} /></span>
                <h3 className="font-bold text-on-surface text-sm">Long-term Soil pH Impact</h3>
              </div>
              <p className="text-xs text-on-surface-variant mb-3">Monitoring 12 regional sectors for changes in pH related to new organic fertilizers.</p>
              <div className="w-full bg-surface-variant rounded-full h-1.5 mb-1">
                 <div className="bg-primary h-1.5 rounded-full" style={{ width: '65%' }}></div>
              </div>
              <div className="text-[10px] text-right font-bold text-on-surface-variant">65% DATA COLLECTED</div>
            </div>
            <div className="bg-surface-container-low p-4 rounded-xl border border-surface-variant">
              <div className="flex gap-2 items-center mb-2">
                <span className="p-1 bg-amber-100 text-amber-700 rounded-md"><Bug size={16} /></span>
                <h3 className="font-bold text-on-surface text-sm">Aphid Resistance Trial</h3>
              </div>
              <p className="text-xs text-on-surface-variant mb-3">Testing newly developed companion planting layouts in high-risk zones.</p>
              <div className="w-full bg-surface-variant rounded-full h-1.5 mb-1">
                 <div className="bg-amber-500 h-1.5 rounded-full" style={{ width: '30%' }}></div>
              </div>
              <div className="text-[10px] text-right font-bold text-on-surface-variant">30% DATA COLLECTED</div>
            </div>
          </div>
        </motion.div>
        )}

        {/* Soil Moisture Card (Farmer / Researcher) */}
        {(role === 'farmer' || role === 'researcher') && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="agri-card"
        >
          <div className="flex justify-between items-center mb-4">
            <h2 className="headline-sm text-primary">Soil Moisture</h2>
            <Droplets className="text-primary" size={20} />
          </div>
          <div className="data-display text-primary mb-1">32%</div>
          <div className="text-sm text-on-surface-variant mb-6">Average across all sectors</div>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between label-sm uppercase">
                <span>Sector 1 (Corn)</span>
                <span className="text-primary">45%</span>
              </div>
              <div className="h-2 w-full bg-surface-variant rounded-full overflow-hidden">
                <div className="h-full bg-primary" style={{ width: '45%' }}></div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between label-sm uppercase">
                <span>Sector 2 (Soy)</span>
                <span className="text-primary">38%</span>
              </div>
              <div className="h-2 w-full bg-surface-variant rounded-full overflow-hidden">
                <div className="h-full bg-primary" style={{ width: '38%' }}></div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between label-sm uppercase">
                <span>Sector 4 (Wheat)</span>
                <span className="text-error">12%</span>
              </div>
              <div className="h-2 w-full bg-error-container rounded-full overflow-hidden">
                <div className="h-full bg-error" style={{ width: '12%' }}></div>
              </div>
            </div>
          </div>
        </motion.div>
        )}

        {/* Quick Links */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2 agri-card"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="headline-sm text-primary">Quick Shortcuts</h2>
            <button 
              onClick={() => onNavigate('stats')}
              className="text-primary label-caps border border-outline-variant px-4 py-1.5 rounded-full hover:bg-primary hover:text-white transition-all"
            >
              ALL STATS
            </button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div 
              onClick={() => onNavigate('stats')}
              className="cursor-pointer text-center p-4 bg-surface-container-low rounded-xl border border-surface-variant hover:border-primary hover:bg-primary/5 transition-all group"
            >
              <div className="flex justify-center mb-3 text-primary group-hover:scale-110 transition-transform">
                <LayoutDashboard size={32} />
              </div>
              <div className="label-sm text-on-surface uppercase text-[10px]">Statistics</div>
            </div>
            <div 
              onClick={() => onNavigate('monitoring')}
              className="cursor-pointer text-center p-4 bg-surface-container-low rounded-xl border border-surface-variant hover:border-primary hover:bg-primary/5 transition-all group"
            >
              <div className="flex justify-center mb-3 text-primary group-hover:scale-110 transition-transform">
                <Activity size={32} />
              </div>
              <div className="label-sm text-on-surface uppercase text-[10px]">Climate Data</div>
            </div>
            <div 
              onClick={() => onNavigate('marketplace')}
              className="cursor-pointer text-center p-4 bg-surface-container-low rounded-xl border border-surface-variant hover:border-primary hover:bg-primary/5 transition-all group"
            >
              <div className="flex justify-center mb-3 text-primary group-hover:scale-110 transition-transform">
                <ShoppingCart size={32} />
              </div>
              <div className="label-sm text-on-surface uppercase text-[10px]">Marketplace</div>
            </div>
            <div 
              onClick={() => onNavigate('community')}
              className="cursor-pointer text-center p-4 bg-surface-container-low rounded-xl border border-surface-variant hover:border-primary hover:bg-primary/5 transition-all group"
            >
              <div className="flex justify-center mb-3 text-primary group-hover:scale-110 transition-transform">
                <Users size={32} />
              </div>
              <div className="label-sm text-on-surface uppercase text-[10px]">Community</div>
            </div>
            <div 
              onClick={() => onNavigate('scanner')}
              className="cursor-pointer text-center p-4 bg-surface-container-low rounded-xl border border-surface-variant hover:border-primary hover:bg-primary/5 transition-all group"
            >
              <div className="flex justify-center mb-3 text-primary group-hover:scale-110 transition-transform">
                <ScanLine size={32} />
              </div>
              <div className="label-sm text-on-surface uppercase text-[10px]">Plant Scanner</div>
            </div>
          </div>
        </motion.div>

        {/* AI Recommendations */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="agri-card"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-primary/10 rounded-xl">
              <Sparkles className="text-primary" size={20} />
            </div>
            <h2 className="headline-sm text-primary">AI Insights</h2>
          </div>
          <ul className="space-y-4">
            {role === 'farmer' && (
              <>
                <li className="flex items-start gap-3 p-3 bg-primary-container/10 rounded-2xl border border-primary/20">
                  <Bug className="text-primary shrink-0 mt-0.5" size={16} />
                  <div>
                    <div className="label-sm text-primary font-black uppercase mb-1">PEST ACTIVITY LIKELY</div>
                    <div className="text-[13px] text-on-surface-variant leading-relaxed">
                      Conditions favorable for aphids in Sector 2 over next 48h. Recommend scouting.
                    </div>
                  </div>
                </li>
                <li className="flex items-start gap-3 p-3 bg-surface-container-low rounded-2xl border border-surface-variant">
                  <Sprout className="text-on-surface-variant shrink-0 mt-0.5" size={16} />
                  <div>
                    <div className="label-sm text-on-surface font-black uppercase mb-1">OPTIMAL HARVEST WINDOW</div>
                    <div className="text-[13px] text-on-surface-variant leading-relaxed">
                      Sector 1 corn ready for harvest starting Thursday based on GDD accumulation.
                    </div>
                  </div>
                </li>
              </>
            )}
            
            {role === 'buyer' && (
              <>
                <li className="flex items-start gap-3 p-3 bg-emerald-50 rounded-2xl border border-emerald-100">
                  <ShoppingCart className="text-emerald-600 shrink-0 mt-0.5" size={16} />
                  <div>
                    <div className="label-sm text-emerald-700 font-black uppercase mb-1">PRICE FORECAST: CORN</div>
                    <div className="text-[13px] text-emerald-800 leading-relaxed">
                      Prices are predicted to rise next week due to regional shortages. Consider securing supplies now.
                    </div>
                  </div>
                </li>
                <li className="flex items-start gap-3 p-3 bg-surface-container-low rounded-2xl border border-surface-variant">
                  <Activity className="text-on-surface-variant shrink-0 mt-0.5" size={16} />
                  <div>
                    <div className="label-sm text-on-surface font-black uppercase mb-1">NEW SUPPLIERS NEARBY</div>
                    <div className="text-[13px] text-on-surface-variant leading-relaxed">
                      3 new verified organic farmers registered within your 50km purchasing radius.
                    </div>
                  </div>
                </li>
              </>
            )}

             {role === 'distributor' && (
              <>
                <li className="flex items-start gap-3 p-3 bg-blue-50 rounded-2xl border border-blue-100">
                  <Zap className="text-blue-600 shrink-0 mt-0.5" size={16} />
                  <div>
                    <div className="label-sm text-blue-700 font-black uppercase mb-1">ROUTE OPTIMIZATION</div>
                    <div className="text-[13px] text-blue-800 leading-relaxed">
                      Consolidating pickups in North Valley could save 12% in fuel costs tomorrow.
                    </div>
                  </div>
                </li>
              </>
            )}
            
             {role === 'researcher' && (
              <>
                <li className="flex items-start gap-3 p-3 bg-amber-50 rounded-2xl border border-amber-100">
                  <Sparkles className="text-amber-600 shrink-0 mt-0.5" size={16} />
                  <div>
                    <div className="label-sm text-amber-700 font-black uppercase mb-1">LONG-TERM TREND</div>
                    <div className="text-[13px] text-amber-800 leading-relaxed">
                      Soil nitrogen depletion rate in surveyed areas has increased by 4% year-over-year.
                    </div>
                  </div>
                </li>
              </>
            )}
          </ul>
          
          {(role === 'farmer' || role === 'researcher') && (
            <button 
              onClick={() => onNavigate('rotation')}
              className="w-full mt-6 py-4 bg-primary/5 hover:bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-between px-6 transition-all group"
            >
              <div className="flex items-center gap-3">
                <RefreshCw size={20} className="text-primary group-hover:rotate-180 transition-transform duration-500" />
                <div className="text-left">
                  <p className="label-caps text-[10px] text-primary">STRATEGIC TOOL</p>
                  <p className="headline-xs text-primary">Rotation Planner</p>
                </div>
              </div>
              <ArrowUpRight size={20} className="text-primary opacity-50 group-hover:opacity-100 transition-opacity" />
            </button>
          )}
        </motion.div>

      </div>
    </div>
  );
}
