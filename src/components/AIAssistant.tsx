import { useState, useEffect } from 'react';
import { Search, Info, CheckCircle2, Circle, Sun, ThumbsUp, ThumbsDown, Bell, Trash2, Users, RotateCcw, Sprout, Layers, Calendar } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import { motion, AnimatePresence } from 'motion/react';
import { collection, addDoc, serverTimestamp, onSnapshot, query, deleteDoc, doc, updateDoc, orderBy, limit } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import ProfileModal from './UserProfile';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

interface Reminder {
  id: string;
  taskId: string;
  taskTitle: string;
  time: string;
  status: 'active' | 'triggered';
}

interface ChatMessage {
  id: string;
  query: string;
  response: string;
  timestamp: any;
  userId: string;
}

export default function AIAssistant() {
  const [queryText, setQueryText] = useState('');
  const [response, setResponse] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<'helpful' | 'not-helpful' | null>(null);
  const [reminders, setReminders] = useState<Record<string, Reminder>>({});
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [showReminderPicker, setShowReminderPicker] = useState<string | null>(null);
  const [reminderTime, setReminderTime] = useState('');
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null);
  
  // Rotation Planner states
  const [currentCropsInput, setCurrentCropsInput] = useState('');
  const [soilType, setSoilType] = useState('Loamy');
  const [rotationPlan, setRotationPlan] = useState<string | null>(null);
  const [planLoading, setPlanLoading] = useState(false);

  useEffect(() => {
    // Request notification permission
    if ("Notification" in window && Notification.permission !== "granted" && Notification.permission !== "denied") {
      Notification.requestPermission();
    }

    const unsubscribeReminders = onSnapshot(collection(db, 'reminders'), (snapshot) => {
      const remindersData: Record<string, Reminder> = {};
      snapshot.forEach((doc) => {
        const data = doc.data() as Omit<Reminder, 'id'>;
        remindersData[data.taskId] = { id: doc.id, ...data };
      });
      setReminders(remindersData);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'reminders');
    });

    const chatQuery = query(
      collection(db, 'chats'),
      orderBy('timestamp', 'desc'),
      limit(20)
    );

    const unsubscribeChat = onSnapshot(chatQuery, (snapshot) => {
      const chats: ChatMessage[] = [];
      snapshot.forEach((doc) => {
        chats.push({ id: doc.id, ...doc.data() } as ChatMessage);
      });
      setChatHistory(chats);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'chats');
    });

    return () => {
      unsubscribeReminders();
      unsubscribeChat();
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date().getTime();
      Object.entries(reminders).forEach(([taskId, reminderData]) => {
        const reminder = reminderData as Reminder;
        if (reminder.status === 'active' && new Date(reminder.time).getTime() <= now) {
          // Trigger notification
          if ("Notification" in window && Notification.permission === "granted") {
            const task = tasks.find(t => t.id === taskId);
            new Notification("Task Reminder: Aurora AI", {
              body: `It's time for: ${task?.title || 'Your task'}`,
              icon: "https://api.iconify.design/lucide:bot.svg"
            });
          }
          // Mark as triggered in Firestore
          try {
            updateDoc(doc(db, 'reminders', reminder.id), { status: 'triggered' });
          } catch (error) {
            handleFirestoreError(error, OperationType.UPDATE, `reminders/${reminder.id}`);
          }
        }
      });
    }, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, [reminders]);

  const tasks = [
    { id: '1', title: 'Pest Spray: Corn B', status: 'In Progress', color: 'bg-amber-500' },
    { id: '2', title: 'Harvest: Rice Field 1', status: 'Not Started', color: 'bg-stone-300', textDark: true },
    { id: '3', title: 'Soil Test: South Ridge', status: 'In Progress', color: 'bg-agri-accent' },
  ];

  const handleSetReminder = async (taskId: string) => {
    if (reminderTime) {
      const task = tasks.find(t => t.id === taskId);
      try {
        await addDoc(collection(db, 'reminders'), {
          taskId,
          taskTitle: task?.title || 'Unknown Task',
          time: reminderTime,
          status: 'active',
          createdAt: serverTimestamp()
        });
        setShowReminderPicker(null);
        setReminderTime('');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'reminders');
      }
    }
  };

  const handleDeleteReminder = async (reminderId: string) => {
    try {
      await deleteDoc(doc(db, 'reminders', reminderId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `reminders/${reminderId}`);
    }
  };

  const handleClearAll = async () => {
    try {
      const deletePromises = (Object.values(reminders) as Reminder[]).map(reminder => 
        deleteDoc(doc(db, 'reminders', reminder.id))
      );
      await Promise.all(deletePromises);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'reminders (batch)');
    }
  };

  const handleSearch = async () => {
    if (!queryText) return;
    setLoading(true);
    setFeedback(null);
    try {
      const result = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `You are Aurora AI, an expert agricultural consultant. Answer this query concisely: ${queryText}`
      });
      const aiResponse = result.text || 'No response found.';
      setResponse(aiResponse);

      // Save to chat history
      await addDoc(collection(db, 'chats'), {
        query: queryText,
        response: aiResponse,
        timestamp: serverTimestamp(),
        userId: 'current_user' // Placeholder for actual auth
      });
      
      setQueryText('');
    } catch (error) {
      setResponse('Failed to get AI recommendations. Please check your API key.');
      console.error("AI Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateRotationPlan = async () => {
    if (!currentCropsInput) return;
    setPlanLoading(true);
    setRotationPlan(null);
    try {
      const result = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `You are an expert agricultural scientist. Provide an optimal 4-season crop rotation plan for a farm currently growing: ${currentCropsInput}. The soil type is ${soilType}. Consider soil nitrogen fixation, pest cycle disruption, and nutrient balance. Provide the output as a clear, structured schedule with reasoning for each step.`
      });
      const aiPlan = result.text || 'No rotation plan found.';
      setRotationPlan(aiPlan);

      // Save to rotation history
      await addDoc(collection(db, 'rotations'), {
        currentCrops: currentCropsInput.split(',').map(c => c.trim()),
        soilType: soilType,
        schedule: aiPlan,
        timestamp: serverTimestamp(),
        userId: 'current_user' // Placeholder
      });
      
    } catch (error) {
      setRotationPlan('Failed to generate rotation plan. Please try again.');
      console.error("AI Rotation Error:", error);
    } finally {
      setPlanLoading(false);
    }
  };

  const handleFeedback = async (type: 'helpful' | 'not-helpful') => {
    if (!response) return;
    
    setFeedback(type);
    try {
      await addDoc(collection(db, 'feedback'), {
        query: queryText || 'Recent Interaction', // fallback if queryText was cleared
        response: response,
        feedback: type,
        timestamp: serverTimestamp(),
      });
      console.log(`Feedback successfully stored in Firestore: ${type}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'feedback');
    }
  };

  return (
    <div className="min-h-screen bg-stone-bg">
       {/* AI Header Section */}
       <section className="bg-stone-800 rounded-b-[48px] p-8 pb-12 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-stone-700/20 rounded-full -mr-32 -mt-32"></div>
          
          <div className="relative z-10">
             <div className="flex items-center gap-4 mb-10">
                <div className="w-12 h-12 rounded-2xl bg-agri-accent flex items-center justify-center shadow-lg shadow-agri-accent/20">
                   <div className="w-7 h-7 border-4 border-stone-800 rounded-full border-t-transparent animate-spin-slow"></div>
                </div>
                <div>
                   <h3 className="text-xl font-bold font-serif text-white tracking-wide">Aurora AI</h3>
                   <p className="text-[10px] text-stone-400 font-bold uppercase tracking-widest">Digital Consultant</p>
                </div>
             </div>

             <div className="bg-stone-700/30 backdrop-blur-md border border-stone-600/50 p-6 rounded-3xl mb-8">
                <p className="text-stone-300 text-sm italic leading-relaxed">
                  "Aphid detected on Corn Block B. Recommend organic Neem oil application before 10 AM."
                </p>
             </div>

             {/* Search Bar */}
             <div className="relative flex items-center bg-white rounded-2xl px-5 py-4 shadow-xl border border-stone-100">
                <Search size={20} className="text-stone-300 mr-4" />
                <input 
                  type="text" 
                  placeholder="Ask Aurora AI..." 
                  className="flex-1 bg-transparent outline-none text-stone-800 placeholder:text-stone-300 text-sm font-medium"
                  value={queryText}
                  onChange={(e) => setQueryText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
                <button onClick={handleSearch} disabled={loading} className="text-agri-green font-bold text-xs uppercase tracking-widest px-4 py-2 bg-stone-100 rounded-xl hover:bg-agri-accent hover:text-stone-800 transition-all">
                  {loading ? '...' : 'Send'}
                </button>
             </div>
          </div>
       </section>

       {/* AI Insights & Tracking */}
       <div className="p-8 space-y-10">
          {selectedProfileId && (
            <ProfileModal userId={selectedProfileId} onClose={() => setSelectedProfileId(null)} readOnly />
          )}

          {response && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-agri-green rounded-[32px] p-8 text-white shadow-xl relative"
            >
               <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-agri-accent/20 flex items-center justify-center">
                      <Info size={16} className="text-agri-accent" />
                    </div>
                    <h4 className="text-lg font-serif italic text-agri-accent">Aurora's Directive</h4>
                  </div>
                  
                  {/* Feedback Mechanism */}
                  {!feedback ? (
                    <div className="flex items-center gap-2">
                       <button 
                         onClick={() => handleFeedback('helpful')}
                         className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors"
                         title="Helpful"
                       >
                         <ThumbsUp size={14} className="text-stone-300" />
                       </button>
                       <button 
                         onClick={() => handleFeedback('not-helpful')}
                         className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors"
                         title="Not Helpful"
                       >
                         <ThumbsDown size={14} className="text-stone-300" />
                       </button>
                    </div>
                  ) : (
                    <span className="text-[10px] font-bold uppercase tracking-widest text-agri-accent/60">
                      Feedback Received
                    </span>
                  )}
               </div>
               <p className="text-sm leading-relaxed text-stone-100 mb-4">{response}</p>
               
               {feedback && (
                 <motion.div 
                   initial={{ opacity: 0, y: 5 }}
                   animate={{ opacity: 1, y: 0 }}
                   className="text-xs italic text-stone-300 border-t border-white/10 pt-4"
                 >
                   {feedback === 'helpful' 
                     ? "Thank you! We're glad it helped." 
                     : "Thanks for the feedback. We'll work to improve."}
                 </motion.div>
               )}
            </motion.div>
          )}

          {/* Expert Collaborators */}
          <section>
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-serif font-bold text-agri-green">Nearby Experts</h3>
                <div className="flex items-center gap-2">
                  <Users size={14} className="text-stone-400" />
                  <span className="text-stone-400 text-[10px] font-bold uppercase tracking-widest">3 Online</span>
                </div>
             </div>
             <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
                <ExpertCard 
                  name="Jane Doe" 
                  expertise="Hydroponics" 
                  flag="🇺🇸" 
                  onClick={() => setSelectedProfileId('farmer_jane')} 
                />
                <ExpertCard 
                  name="Marco Silva" 
                  expertise="Soil Health" 
                  flag="🇧🇷" 
                  onClick={() => setSelectedProfileId('farmer_marco')} 
                />
                <ExpertCard 
                  name="Yuki Tanaka" 
                  expertise="Drone Ops" 
                  flag="🇯🇵" 
                  onClick={() => setSelectedProfileId('farmer_yuki')} 
                />
             </div>
          </section>

          {/* Consultation History Section */}
          {chatHistory.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-10"
            >
               <div className="flex justify-between items-center mb-6">
                  <h3 className="text-2xl font-serif font-bold text-agri-green">Consultation History</h3>
                  <div className="flex items-center gap-2">
                    <Sun size={14} className="text-agri-accent" />
                    <span className="text-stone-400 text-[10px] font-bold uppercase tracking-widest">{chatHistory.length} Interactions</span>
                  </div>
               </div>
               <div className="max-h-[500px] overflow-y-auto no-scrollbar space-y-4 pr-1">
                  {chatHistory.map((item) => (
                    <div key={item.id} className="bg-white rounded-[32px] p-6 border border-stone-100 shadow-sm hover:shadow-md transition-all group">
                       <div className="flex justify-between items-start gap-4 mb-4">
                          <div className="flex items-start gap-3 flex-1">
                             <div className="w-8 h-8 rounded-xl bg-stone-50 flex items-center justify-center shrink-0">
                                <Users size={14} className="text-stone-400" />
                             </div>
                             <p className="text-sm font-bold text-stone-800 leading-tight">"{item.query}"</p>
                          </div>
                          <span className="text-[9px] font-bold text-stone-300 uppercase tracking-widest bg-stone-50 px-2 py-1 rounded-lg">
                            {item.timestamp?.toDate ? item.timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Now'}
                          </span>
                       </div>
                       <div className="bg-stone-50/50 rounded-2xl p-4 border border-stone-100/50 relative overflow-hidden group-hover:bg-agri-green/[0.02] transition-colors">
                          <div className="absolute top-0 left-0 w-1 h-full bg-agri-accent/30 rounded-full"></div>
                          <p className="text-xs leading-relaxed text-stone-600">
                            {item.response}
                          </p>
                       </div>
                    </div>
                  ))}
               </div>
            </motion.section>
          )}

          {/* Crop Rotation Planner */}
          <section className="bg-white rounded-[48px] p-10 border border-stone-100 shadow-sm relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-agri-accent/5 rounded-full -mr-16 -mt-16"></div>
             
             <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-agri-green/5 flex items-center justify-center">
                   <RotateCcw size={20} className="text-agri-green" />
                </div>
                <div>
                   <h3 className="text-2xl font-serif font-bold text-agri-green">Rotation Planner</h3>
                   <p className="text-[10px] text-stone-400 font-bold uppercase tracking-widest">Optimized Field Management</p>
                </div>
             </div>

             <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="space-y-2">
                      <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest flex items-center gap-2">
                        <Sprout size={12} /> Current Crops
                      </label>
                      <input 
                        type="text" 
                        placeholder="e.g. Corn, Soybeans, Rice" 
                        className="w-full bg-stone-50 p-4 rounded-2xl border border-transparent focus:border-agri-green/20 outline-none text-sm font-medium text-stone-800 transition-all"
                        value={currentCropsInput}
                        onChange={(e) => setCurrentCropsInput(e.target.value)}
                      />
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest flex items-center gap-2">
                        <Layers size={12} /> Soil Type
                      </label>
                      <select 
                        className="w-full bg-stone-50 p-4 rounded-2xl border border-transparent focus:border-agri-green/20 outline-none text-sm font-bold text-stone-800 appearance-none cursor-pointer"
                        value={soilType}
                        onChange={(e) => setSoilType(e.target.value)}
                      >
                         <option value="Loamy">Loamy (Ideal)</option>
                         <option value="Clay">Clay (Heavy)</option>
                         <option value="Sandy">Sandy (Dry)</option>
                         <option value="Silty">Silty (Fine)</option>
                         <option value="Peaty">Peaty (Acidic)</option>
                      </select>
                   </div>
                </div>

                <button 
                  onClick={handleGenerateRotationPlan}
                  disabled={planLoading || !currentCropsInput}
                  className="w-full bg-agri-green text-white py-5 rounded-[24px] font-bold text-sm uppercase tracking-widest shadow-xl shadow-agri-green/10 hover:scale-[1.01] active:scale-95 transition-all disabled:grayscale disabled:opacity-50 flex items-center justify-center gap-3"
                >
                   {planLoading ? (
                     <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                   ) : (
                     <>
                       <Calendar size={18} />
                       Generate Optimal Cycle
                     </>
                   )}
                </button>

                <div className="relative">
                  {rotationPlan && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-stone-50 rounded-[32px] p-8 border border-stone-100 mt-6"
                    >
                       <div className="flex items-center gap-2 mb-6">
                          <div className="w-8 h-8 rounded-xl bg-agri-accent flex items-center justify-center">
                             <CheckCircle2 size={16} className="text-stone-800" />
                          </div>
                          <h4 className="text-lg font-serif italic text-stone-800">Scientifically Optimized Schedule</h4>
                       </div>
                       <div className="prose prose-sm prose-stone max-w-none text-stone-600 leading-relaxed">
                          <div className="bg-white p-6 rounded-2xl border border-stone-100 shadow-sm font-sans whitespace-pre-wrap text-xs font-medium leading-relaxed">
                            {rotationPlan}
                          </div>
                       </div>
                    </motion.div>
                  )}
                </div>
             </div>
          </section>

          {/* Pest Intelligence Section */}
          <section>
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-serif font-bold text-agri-green">Pest Intelligence</h3>
                <button className="text-stone-400 text-[10px] font-bold uppercase tracking-widest hover:text-agri-green">History</button>
             </div>
             <div className="bg-white rounded-[40px] p-4 shadow-sm border border-stone-100 h-80 relative group overflow-hidden">
                <img 
                  src="https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=1000" 
                  className="w-full h-full object-cover rounded-[32px] transition-transform duration-500 group-hover:scale-105"
                  alt="Crop"
                />
                <div className="absolute bottom-10 left-10 right-10 flex flex-col gap-3">
                   <div className="bg-stone-800/90 backdrop-blur-xl border border-white/20 p-4 rounded-2xl flex items-center justify-between">
                      <div className="flex flex-col">
                         <span className="text-white text-sm font-bold">Block B: Paddy Rice</span>
                         <span className="text-stone-400 text-[9px] uppercase tracking-widest font-bold">Scanning for Aphids</span>
                      </div>
                      <span className="bg-agri-accent text-stone-900 px-3 py-1 rounded-full text-[9px] font-bold uppercase shadow-lg shadow-agri-accent/20">98% Clarity</span>
                   </div>
                </div>
             </div>
          </section>

          {/* Operation Status */}
          <section className="pb-10">
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-serif font-bold text-agri-green">Operation Status</h3>
                <div className="flex gap-4">
                   {Object.keys(reminders).length > 0 && (
                     <button 
                       onClick={handleClearAll}
                       className="text-red-500 text-[10px] font-bold uppercase tracking-widest hover:underline"
                     >
                        Clear All
                     </button>
                   )}
                   <button className="text-stone-400 text-[10px] font-bold uppercase tracking-widest">Manage Tasks</button>
                </div>
             </div>
             <div className="grid grid-cols-1 gap-3">
                {tasks.map(task => (
                  <div key={task.id} className="relative">
                    <StatusRow 
                      title={task.title} 
                      status={task.status} 
                      color={task.color} 
                      textDark={task.textDark}
                      reminder={reminders[task.id]?.time}
                      onSetReminder={() => setShowReminderPicker(task.id)}
                      onDeleteReminder={() => handleDeleteReminder(reminders[task.id].id)}
                    />
                    {showReminderPicker === task.id && (
                      <div className="absolute top-full left-0 right-0 mt-2 p-4 bg-white rounded-2xl shadow-xl z-20 border border-stone-100 flex gap-2 items-center">
                        <input 
                          type="datetime-local" 
                          className="flex-1 bg-stone-50 p-2 rounded-lg text-xs font-bold outline-none"
                          value={reminderTime}
                          onChange={(e) => setReminderTime(e.target.value)}
                        />
                        <button 
                          onClick={() => handleSetReminder(task.id)}
                          className="bg-agri-green text-white text-[10px] font-bold uppercase px-3 py-2 rounded-lg"
                        >
                          Set
                        </button>
                        <button 
                          onClick={() => setShowReminderPicker(null)}
                          className="text-stone-400 text-[10px] font-bold uppercase p-2"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                ))}
             </div>
          </section>
       </div>
    </div>
  );
}

function ExpertCard({ name, expertise, flag, onClick }: { name: string, expertise: string, flag: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="bg-white min-w-[140px] p-5 rounded-[32px] border border-stone-100 shadow-sm hover:shadow-md transition-all text-left"
    >
       <div className="w-10 h-10 bg-stone-50 rounded-2xl flex items-center justify-center text-xs font-bold text-stone-400 mb-4">
          {name.split(' ').map(n => n[0]).join('')}
       </div>
       <h5 className="text-sm font-bold text-stone-800 leading-tight mb-1">{name} {flag}</h5>
       <p className="text-[9px] font-bold text-agri-green uppercase tracking-widest">{expertise}</p>
    </button>
  );
}

function StatusRow({ title, status, color, textDark, reminder, onSetReminder, onDeleteReminder }: { 
  title: string, 
  status: string, 
  color: string, 
  textDark?: boolean,
  reminder?: string,
  onSetReminder?: () => void,
  onDeleteReminder?: () => void
}) {
  return (
    <div className="flex items-center justify-between p-5 rounded-[24px] bg-white border border-stone-100 shadow-sm hover:shadow-md transition-all">
       <div className="flex flex-col">
         <span className="text-sm font-bold text-stone-800 font-display">{title}</span>
         {reminder && (
           <div className="flex items-center gap-2 mt-1">
             <span className="text-[8px] font-bold text-agri-green uppercase tracking-widest flex items-center gap-1">
               <Bell size={8} /> Reminder: {new Date(reminder).toLocaleString()}
             </span>
             <button onClick={onDeleteReminder} className="p-1 hover:text-red-500 text-stone-300 transition-colors">
               <Trash2 size={10} />
             </button>
           </div>
         )}
       </div>
       <div className="flex items-center gap-2">
         {status === 'Not Started' && !reminder && (
           <button 
             onClick={onSetReminder}
             className="p-2 bg-stone-50 rounded-lg hover:bg-stone-100 transition-colors"
             title="Set Reminder"
           >
             <Bell size={12} className="text-stone-400" />
           </button>
         )}
         <span className={`text-[9px] ${color} ${textDark ? 'text-stone-800' : 'text-stone-900'} px-3 py-1.5 rounded-full font-extrabold uppercase tracking-widest shadow-sm`}>
           {status}
         </span>
       </div>
    </div>
  );
}

function Bot({ size }: { size: number }) {
  return <img src="https://api.iconify.design/lucide:bot.svg?color=white" className={`w-${size} h-${size}`} alt="bot" />
}

function ActivityCard({ title, status, color, textDark }: { title: string, status: string, color: string, textDark?: boolean }) {
  return (
    <div className={`${color} min-w-[140px] h-32 rounded-[28px] p-4 flex flex-col justify-between shadow-md`}>
      <span className={`text-[10px] font-bold px-2 py-1 bg-white/20 backdrop-blur-sm rounded-full w-fit ${textDark ? 'text-gray-900 border-gray-900/10' : 'text-white border-white/10'} border`}>
        {status}
      </span>
      <h5 className={`text-sm font-bold ${textDark ? 'text-gray-900' : 'text-white'}`}>{title}</h5>
    </div>
  );
}
