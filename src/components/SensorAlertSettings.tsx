import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  Plus, 
  Trash2, 
  AlertTriangle, 
  Droplets, 
  Thermometer, 
  Cloud,
  ChevronRight,
  ArrowUp,
  ArrowDown,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth } from '../lib/firebase';
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy,
  onSnapshot, 
  deleteDoc, 
  doc, 
  updateDoc,
  serverTimestamp 
} from 'firebase/firestore';
import { SensorThreshold } from '../types';

interface SensorAlertSettingsProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SensorAlertSettings({ isOpen, onClose }: SensorAlertSettingsProps) {
  const [alerts, setAlerts] = useState<SensorThreshold[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(true);

  // Form State
  const [sensorType, setSensorType] = useState<'moisture' | 'temperature' | 'humidity'>('moisture');
  const [thresholdValue, setThresholdValue] = useState<number>(0);
  const [condition, setCondition] = useState<'above' | 'below'>('above');

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'thresholds'),
      where('userId', '==', auth.currentUser.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const alertsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as any[];
      setAlerts(alertsData as SensorThreshold[]);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching thresholds:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleAddAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;

    try {
      await addDoc(collection(db, 'thresholds'), {
        sensorType,
        thresholdValue: Number(thresholdValue),
        condition,
        isEnabled: true,
        userId: auth.currentUser.uid,
        createdAt: serverTimestamp()
      });
      setIsAdding(false);
      resetForm();
    } catch (error) {
      console.error("Error adding alert:", error);
    }
  };

  const resetForm = () => {
    setSensorType('moisture');
    setThresholdValue(0);
    setCondition('above');
  };

  const handleDeleteAlert = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'thresholds', id));
    } catch (error) {
      console.error("Error deleting alert:", error);
    }
  };

  const toggleAlert = async (id: string, currentStatus: boolean) => {
    try {
      await updateDoc(doc(db, 'thresholds', id), {
        isEnabled: !currentStatus
      });
    } catch (error) {
      console.error("Error toggling alert:", error);
    }
  };

  const getSensorIcon = (type: string) => {
    switch (type) {
      case 'moisture': return <Droplets size={16} className="text-primary" />;
      case 'temperature': return <Thermometer size={16} className="text-amber-600" />;
      case 'humidity': return <Cloud size={16} className="text-blue-500" />;
      default: return <Bell size={16} />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]"
          />
          <motion.div 
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-x-0 bottom-0 top-12 bg-[#f4f2ee] rounded-t-[40px] z-[101] shadow-2xl flex flex-col overflow-hidden max-w-md mx-auto"
          >
            {/* Header */}
            <div className="p-8 pb-4 flex justify-between items-center bg-white border-b border-stone-200">
              <div>
                <h2 className="headline-md text-primary flex items-center gap-2">
                  <Bell size={24} />
                  Sensor Alerts
                </h2>
                <p className="body-sm text-on-surface-variant mt-1">Configure your IoT threshold triggers.</p>
              </div>
              <button 
                onClick={onClose}
                className="p-3 bg-stone-100 rounded-full hover:bg-stone-200 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-6">
              {/* Add New Trigger Button */}
              {!isAdding && (
                <button 
                  onClick={() => setIsAdding(true)}
                  className="w-full py-4 bg-white border-2 border-dashed border-primary/20 rounded-3xl flex items-center justify-center gap-3 text-primary font-bold hover:bg-primary/5 transition-all group"
                >
                  <Plus size={20} className="group-hover:scale-110 transition-transform" />
                  Add Custom Threshold
                </button>
              )}

              {/* Add Alert Form */}
              <AnimatePresence>
                {isAdding && (
                  <motion.form 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    onSubmit={handleAddAlert}
                    className="bg-white p-6 rounded-[32px] border border-primary/10 shadow-xl space-y-5"
                  >
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="label-caps text-primary font-black">NEW THRESHOLD</h3>
                      <button 
                        type="button" 
                        onClick={() => setIsAdding(false)}
                        className="text-stone-400 hover:text-stone-600"
                      >
                        <X size={18} />
                      </button>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="label-caps text-[10px] text-stone-400 mb-2 block">SENSOR TYPE</label>
                        <div className="grid grid-cols-3 gap-2">
                          {(['moisture', 'temperature', 'humidity'] as const).map(type => (
                            <button
                              key={type}
                              type="button"
                              onClick={() => setSensorType(type)}
                              className={`py-3 rounded-2xl border transition-all flex flex-col items-center gap-2 ${
                                sensorType === type 
                                ? 'bg-primary border-primary text-white shadow-lg' 
                                : 'bg-stone-50 border-stone-100 text-stone-500 hover:bg-stone-100'
                              }`}
                            >
                              {getSensorIcon(type)}
                              <span className="text-[10px] font-bold uppercase">{type}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex gap-4">
                        <div className="flex-1">
                          <label className="label-caps text-[10px] text-stone-400 mb-2 block">CONDITION</label>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setCondition('above')}
                              className={`py-3 rounded-2xl border transition-all flex items-center justify-center gap-2 ${
                                condition === 'above' 
                                ? 'bg-primary border-primary text-white shadow-lg' 
                                : 'bg-stone-50 border-stone-100 text-stone-500 hover:bg-stone-100'
                              }`}
                            >
                              <ArrowUp size={14} />
                              <span className="text-[10px] font-bold uppercase">ABOVE</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setCondition('below')}
                              className={`py-3 rounded-2xl border transition-all flex items-center justify-center gap-2 ${
                                condition === 'below' 
                                ? 'bg-primary border-primary text-white shadow-lg' 
                                : 'bg-stone-50 border-stone-100 text-stone-500 hover:bg-stone-100'
                              }`}
                            >
                              <ArrowDown size={14} />
                              <span className="text-[10px] font-bold uppercase">BELOW</span>
                            </button>
                          </div>
                        </div>

                        <div className="w-1/3">
                          <label className="label-caps text-[10px] text-stone-400 mb-2 block">VALUE</label>
                          <input 
                            type="number"
                            value={thresholdValue}
                            onChange={(e) => setThresholdValue(parseFloat(e.target.value))}
                            className="w-full bg-stone-50 p-4 rounded-2xl border border-stone-100 outline-none focus:border-primary/20 font-bold text-center"
                            placeholder="0"
                          />
                        </div>
                      </div>
                    </div>

                    <button 
                      type="submit"
                      className="w-full py-4 bg-primary text-white label-caps text-[12px] font-black rounded-2xl shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
                    >
                      CREATE ALERT RULE
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>

              {/* Alert List */}
              <div className="space-y-4">
                <h3 className="label-caps text-on-surface-variant font-black">ACTIVE THRESHOLDS</h3>
                {loading ? (
                  <div className="py-20 flex flex-col items-center justify-center gap-4 opacity-50">
                    <div className="w-10 h-10 border-2 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                    <p className="label-caps text-[10px]">Syncing with sensors...</p>
                  </div>
                ) : alerts.length === 0 ? (
                  <div className="bg-white p-10 rounded-[32px] border border-stone-200 text-center opacity-50 flex flex-col items-center">
                    <AlertTriangle size={32} className="mb-3" />
                    <p className="font-bold">No active alerts</p>
                    <p className="text-xs">Your system is running with default settings.</p>
                  </div>
                ) : (
                  alerts.map((alert) => (
                    <motion.div 
                      key={alert.id}
                      layout
                      className={`bg-white p-5 rounded-[28px] border transition-all ${alert.isEnabled ? 'border-primary/10 shadow-sm' : 'border-stone-100 opacity-60'}`}
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-4">
                          <div className={`p-3 rounded-2xl ${
                            alert.sensorType === 'moisture' ? 'bg-primary/5' : 
                            alert.sensorType === 'temperature' ? 'bg-amber-50' : 'bg-blue-50'
                          }`}>
                            {getSensorIcon(alert.sensorType)}
                          </div>
                          <div>
                            <h4 className="font-black text-on-surface uppercase text-xs tracking-tight">
                              {alert.sensorType} ALERT
                            </h4>
                            <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest flex items-center gap-1">
                              Triggers when {alert.condition} {alert.thresholdValue}
                              {alert.sensorType === 'temperature' ? '°C' : '%'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <button 
                            onClick={() => toggleAlert(alert.id, alert.isEnabled)}
                            className={`w-10 h-6 rounded-full p-1 transition-all ${alert.isEnabled ? 'bg-primary' : 'bg-stone-200'}`}
                          >
                            <div className={`w-4 h-4 bg-white rounded-full transition-all ${alert.isEnabled ? 'translate-x-4' : 'translate-x-0'}`} />
                          </button>
                          <button 
                            onClick={() => handleDeleteAlert(alert.id)}
                            className="p-2 text-stone-300 hover:text-error transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="p-8 bg-white border-t border-stone-200">
               <p className="text-[9px] font-bold text-stone-400 text-center uppercase tracking-[0.2em] leading-relaxed">
                 Alerts are checked every 5 minutes against live telemetry data.
                 <br />Ensure your global notifications are enabled.
               </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
