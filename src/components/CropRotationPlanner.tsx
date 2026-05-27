import React, { useState, useEffect } from 'react';
import { 
  RefreshCw, 
  Sparkles, 
  Calendar, 
  History, 
  Sprout, 
  Leaf, 
  X,
  Plus,
  Trash2,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, query, where, onSnapshot, deleteDoc, doc, serverTimestamp, orderBy } from 'firebase/firestore';
import { CropRotationPlan } from '../types';
import { generateRotationPlan } from '../services/geminiService';

export default function CropRotationPlanner() {
  const [plans, setPlans] = useState<CropRotationPlan[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);

  // Form State
  const [currentCrop, setCurrentCrop] = useState('');
  const [soilCondition, setSoilCondition] = useState('');

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'rotationPlans'),
      where('userId', '==', auth.currentUser.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const plansData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as CropRotationPlan[];
      setPlans(plansData);
      setHistoryLoading(false);
    }, (error) => {
      console.error("Error fetching rotation plans:", error);
      setHistoryLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCrop || !soilCondition || loading || !auth.currentUser) return;

    setLoading(true);
    try {
      const generatedPlan = await generateRotationPlan(currentCrop, soilCondition);
      
      await addDoc(collection(db, 'rotationPlans'), {
        userId: auth.currentUser.uid,
        currentCrop,
        soilCondition,
        plan: generatedPlan,
        createdAt: serverTimestamp()
      });

      setIsCreating(false);
      setCurrentCrop('');
      setSoilCondition('');
    } catch (error) {
      console.error("Plan Generation Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'rotationPlans', id));
    } catch (error) {
      console.error("Delete Error:", error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="headline-md text-primary flex items-center gap-3">
            <RefreshCw size={28} className="text-secondary" />
            AI Rotation Planner
          </h2>
          <p className="body-md text-on-surface-variant mt-1 italic">Strategize multi-year crop cycles for optimal yield.</p>
        </div>
        <button 
          onClick={() => setIsCreating(true)}
          className="bg-primary text-white label-caps px-6 py-3 rounded-2xl flex items-center gap-2 hover:bg-primary-container transition-all shadow-xl shadow-primary/20"
        >
          <Sparkles size={18} />
          Generate New Plan
        </button>
      </div>

      <AnimatePresence>
        {isCreating && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCreating(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-x-4 top-[15%] bottom-[15%] md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:w-[480px] bg-white rounded-[40px] z-[101] shadow-2xl flex flex-col overflow-hidden"
            >
              <div className="p-8 pb-4 flex justify-between items-center border-b border-stone-100">
                <h3 className="headline-sm text-primary flex items-center gap-2">
                  <Sparkles size={24} className="text-secondary" />
                  New Strategy
                </h3>
                <button onClick={() => setIsCreating(false)} className="p-2 hover:bg-stone-100 rounded-full">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleGenerate} className="flex-1 overflow-y-auto p-8 space-y-6">
                <div>
                  <label className="label-caps mb-2 block text-on-surface-variant">CURRENT CROP</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Corn, Wheat, Soybean"
                    className="w-full bg-stone-50 border border-stone-200 rounded-2xl px-6 py-4 font-bold text-primary outline-none focus:ring-2 focus:ring-primary/20"
                    value={currentCrop}
                    onChange={e => setCurrentCrop(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="label-caps mb-2 block text-on-surface-variant">SOIL CONDITION</label>
                  <textarea 
                    placeholder="Describe nitrogen levels, pH, moisture, or previous issues..."
                    rows={4}
                    className="w-full bg-stone-50 border border-stone-200 rounded-2xl px-6 py-4 font-bold text-primary outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                    value={soilCondition}
                    onChange={e => setSoilCondition(e.target.value)}
                    required
                  />
                </div>

                <div className="bg-primary/5 p-6 rounded-3xl border border-primary/10">
                  <div className="flex items-start gap-4">
                    <ShieldCheck size={20} className="text-primary shrink-0" />
                    <div>
                      <p className="text-[11px] font-black uppercase text-primary mb-1">Our Process</p>
                      <p className="text-xs text-on-surface-variant leading-relaxed">
                        Gemini analyzes nutrient depletion patterns of your current crop and matches it with 
                        soil-enriching successors to maintain nitrogen balance and break pest cycles.
                      </p>
                    </div>
                  </div>
                </div>

                <button 
                  type="submit"
                  disabled={loading}
                  className="w-full py-5 bg-primary text-white headline-xs rounded-[24px] shadow-2xl shadow-primary/30 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-3"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Consulting Expert...
                    </>
                  ) : (
                    <>
                      <RefreshCw size={20} />
                      Generate 4-Year Plan
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Plans List */}
      <div className="grid grid-cols-1 gap-8">
        {historyLoading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-4 opacity-50">
            <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
            <p className="label-caps text-xs">Accessing Rotation Archives...</p>
          </div>
        ) : plans.length === 0 ? (
          <div className="bg-white p-20 rounded-[48px] border border-stone-100 text-center flex flex-col items-center shadow-sm">
            <div className="w-20 h-20 bg-stone-50 rounded-full flex items-center justify-center mb-6 text-stone-200">
              <Calendar size={48} />
            </div>
            <h3 className="headline-sm text-on-surface">No rotation plans yet</h3>
            <p className="body-md text-on-surface-variant max-w-xs mt-2 italic">
              Generate your first AI-powered crop rotation schedule to start optimizing your land.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {plans.map((plan) => (
              <motion.div 
                key={plan.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-[40px] border border-stone-200 shadow-sm overflow-hidden"
              >
                <div className="p-8 bg-stone-50/50 border-b border-stone-100 flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <div className="bg-primary text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">
                        AI GENERATED
                      </div>
                      <span className="text-xs font-bold text-stone-400">
                        {new Date((plan.createdAt as any)?.toDate()).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                      </span>
                    </div>
                    <h3 className="headline-sm text-on-surface flex items-center gap-2">
                       {plan.currentCrop} 
                       <ArrowRight size={20} className="text-stone-300" /> 
                       Multi-Year Cycle
                    </h3>
                  </div>
                  <button 
                    onClick={() => handleDelete(plan.id)}
                    className="p-3 text-stone-300 hover:text-error hover:bg-error/5 rounded-2xl transition-all"
                  >
                    <Trash2 size={24} />
                  </button>
                </div>

                <div className="p-8">
                   <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                      {plan.plan.map((item, index) => (
                        <div key={index} className="relative group">
                          <div className={`p-6 rounded-[32px] border transition-all h-full flex flex-col ${
                            index === 0 ? 'bg-secondary/5 border-secondary/20 shadow-lg shadow-secondary/5' : 'bg-white border-stone-100'
                          }`}>
                            <div className="flex items-center justify-between mb-4">
                              <span className="label-caps text-[10px] text-on-surface-variant">YEAR {item.year}</span>
                              <div className={`p-2 rounded-xl ${index === 0 ? 'bg-secondary text-white' : 'bg-stone-50 text-stone-400'}`}>
                                {index % 2 === 0 ? <Sprout size={16} /> : <Leaf size={16} />}
                              </div>
                            </div>
                            <h4 className="headline-xs text-on-surface mb-3">{item.crop}</h4>
                            <p className="text-[11px] leading-relaxed text-on-surface-variant font-medium">
                              {item.benefits}
                            </p>
                          </div>
                          {index < plan.plan.length - 1 && (
                            <div className="hidden md:block absolute -right-3 top-1/2 -translate-y-1/2 z-10 text-stone-300">
                               <ArrowRight size={24} />
                            </div>
                          )}
                        </div>
                      ))}
                   </div>

                   <div className="mt-8 pt-8 border-t border-stone-100 flex items-center gap-4">
                      <div className="p-3 bg-stone-100 rounded-2xl text-stone-500">
                        <History size={20} />
                      </div>
                      <div>
                        <p className="label-caps text-[10px] text-stone-400 mb-1">INITIAL SOIL CONTEXT</p>
                        <p className="text-xs text-on-surface font-bold italic line-clamp-1">"{plan.soilCondition}"</p>
                      </div>
                   </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
