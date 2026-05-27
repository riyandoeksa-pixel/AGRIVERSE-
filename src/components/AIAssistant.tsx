import React, { useState, useRef, useEffect } from 'react';
import { 
  BrainCircuit, 
  Send, 
  Camera,
  Image as ImageIcon,
  X,
  Sparkles, 
  Bug, 
  Sprout, 
  Bot, 
  Trash2,
  RefreshCw,
  Info,
  ChevronDown,
  BarChart3,
  MapPin
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  image?: string;
  type?: 'text' | 'pest' | 'harvest' | 'soil';
}

type AIMode = 'General' | 'Agriculture' | 'Market' | 'Research';

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'assistant', content: "Hello! I'm your AgriVerse Assistant. How can I help you optimize your farm today?" }
  ]);
  const [input, setInput] = useState('');
  const [selectedImage, setSelectedImage] = useState<{ url: string; file: File; base64: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<AIMode>('Agriculture');
  const [showModes, setShowModes] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, selectedImage]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage({
          url: URL.createObjectURL(file), // createObjectURL might need cleanup, but keeping simple
          file,
          base64: reader.result as string
        });
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const handleSend = async () => {
    if ((!input.trim() && !selectedImage) || loading) return;

    const userMessage: Message = { 
      id: Date.now().toString(), 
      role: 'user', 
      content: input || (selectedImage ? "Analyze this image." : ""),
      image: selectedImage?.url
    };
    
    setMessages(prev => [...prev, userMessage]);
    
    const queryText = input;
    const imageData = selectedImage ? selectedImage.base64.split(',')[1] : null;
    const mimeType = selectedImage ? selectedImage.file.type : null;
    
    setInput('');
    setSelectedImage(null);
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          input: queryText,
          imageData,
          mimeType,
          mode
        }),
      });

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch (e) {
          errorData = {};
        }
        let errMsg = errorData.error;
        if (typeof errMsg === 'object') {
           errMsg = JSON.stringify(errMsg);
        }
        throw new Error(errMsg || 'Network response was not ok');
      }

      const result = await response.json();
      const text = result.text || "I couldn't generate a response. Please try again.";

      const assistantMessage: Message = { 
        id: (Date.now() + 1).toString(), 
        role: 'assistant', 
        content: text 
      };
      setMessages(prev => [...prev, assistantMessage]);

      // Save to history
      await addDoc(collection(db, 'chats'), {
        query: queryText,
        mode,
        response: text,
        timestamp: serverTimestamp(),
        userId: auth.currentUser?.uid || 'anonymous'
      });
    } catch (error: any) {
      let errorMessage = "I'm having trouble analyzing that request. Please try again or check your connection.";
      const errStr = error.message?.toLowerCase() || '';
      
      if (errStr.includes('gemini_api_key') || errStr.includes('api key not valid') || errStr.includes('permission_denied') || errStr.includes('403') || errStr.includes('permission')) {
        errorMessage = "Error: Invalid or missing Gemini API Key. Please check your API key in the app Settings > Secrets.";
        console.warn('Gemini API Warning:', errorMessage);
      } else {
        console.error('Gemini Error:', error);
      }
      
      setMessages(prev => [...prev, { 
        id: 'err', 
        role: 'assistant', 
        content: errorMessage
      }]);
    } finally {
      setLoading(false);
    }
  };

  const getModeIcon = (m: AIMode) => {
    switch (m) {
      case 'General': return <Sparkles size={16} />;
      case 'Agriculture': return <Sprout size={16} />;
      case 'Market': return <BarChart3 size={16} />;
      case 'Research': return <Bot size={16} />;
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-200px)] max-w-4xl mx-auto bg-surface rounded-3xl shadow-[0_12px_40px_-12px_rgba(0,0,0,0.15)] border border-outline-variant overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 bg-primary text-on-primary flex items-center justify-between border-b border-white/10 z-20">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center backdrop-blur-md shadow-inner">
            <BrainCircuit size={24} />
          </div>
          <div>
            <h2 className="font-bold text-lg leading-tight flex items-center gap-2">
              AgriVerse AI
            </h2>
            <div className="flex items-center gap-1.5 mt-0.5">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
              <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">Online • Context Aware</span>
            </div>
          </div>
        </div>
        
        <div className="relative">
          <button 
            onClick={() => setShowModes(!showModes)}
            className="flex items-center gap-2 px-3 py-1.5 bg-white/10 hover:bg-white/20 transition-all rounded-lg text-sm font-bold border border-white/10"
          >
            {getModeIcon(mode)}
            {mode}
            <ChevronDown size={14} className={`transition-transform duration-300 ${showModes ? 'rotate-180' : ''}`} />
          </button>
          
          <AnimatePresence>
            {showModes && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setShowModes(false)} />
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 top-full mt-2 w-48 bg-surface rounded-xl shadow-2xl border border-outline-variant z-40 overflow-hidden transform-origin-top-right text-on-surface"
                >
                  {(['General', 'Agriculture', 'Market', 'Research'] as AIMode[]).map((m) => (
                    <button
                      key={m}
                      onClick={() => { setMode(m); setShowModes(false); }}
                      className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-bold transition-all ${
                        mode === m ? 'bg-primary/10 text-primary' : 'hover:bg-surface-container'
                      }`}
                    >
                      {getModeIcon(m)}
                      {m}
                    </button>
                  ))}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Context Awareness Banner */}
      <div className="bg-primary/5 border-b border-primary/10 px-4 py-2 flex items-center gap-3 text-xs text-on-surface-variant font-medium">
         <MapPin size={14} className="text-primary" />
         <span>Active Farm Profile: <strong className="text-on-surface">Sector 4, West Region</strong> • Clay Soil</span>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 scroll-smooth bg-surface-container-lowest"
      >
        <AnimatePresence initial={false}>
          {messages.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[85%] flex items-start gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center shadow-lg ${
                  m.role === 'user' ? 'bg-gradient-to-br from-primary to-emerald-600 text-white' : 'bg-surface border-2 border-primary/20 text-primary'
                }`}>
                  {m.role === 'user' ? <Bot size={16} /> : <BrainCircuit size={16} />}
                </div>
                <div className={`p-4 rounded-2xl shadow-sm leading-relaxed text-sm ${
                  m.role === 'user' 
                    ? 'bg-primary text-white rounded-tr-none' 
                    : 'bg-white text-on-surface rounded-tl-none border border-outline-variant shadow-md shadow-black/5'
                }`}>
                  {m.image && (
                    <img src={m.image} alt="User Upload" className="w-full max-w-[240px] h-auto rounded-xl mb-3 border-[3px] border-white/20 shadow-lg object-cover" />
                  )}
                  <div className="whitespace-pre-wrap">{m.content}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white p-4 rounded-2xl rounded-tl-none flex items-center gap-2 border border-outline-variant shadow-md">
              <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce shadow-[0_0_8px_rgba(var(--color-primary),0.5)]" />
              <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce [animation-delay:0.2s] shadow-[0_0_8px_rgba(var(--color-primary),0.5)]" />
              <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce [animation-delay:0.4s] shadow-[0_0_8px_rgba(var(--color-primary),0.5)]" />
            </div>
          </div>
        )}
      </div>

      {/* Suggestions */}
      {messages.length < 3 && (
        <div className="px-4 py-3 flex gap-2 overflow-x-auto no-scrollbar bg-surface-container-lowest border-t border-outline-variant/30">
          <Suggestion text="Analyze Plant Image" icon={<Camera size={14} />} onClick={() => cameraInputRef.current?.click()} />
          <Suggestion text="Local Soil Advice" icon={<Sprout size={14} />} onClick={() => setInput("Based on my location (Sector 4), what fertilizer is best for tomatoes right now?")} />
          <Suggestion text="Summarize Graph" icon={<BarChart3 size={14} />} onClick={() => setInput("Analyze the recent harvest yield statistics graph")} />
        </div>
      )}

      {/* Input */}
      <div className="p-4 bg-white relative z-20 shadow-[0_-10px_20px_rgba(0,0,0,0.02)]">
        <AnimatePresence>
          {selectedImage && (
            <motion.div 
              initial={{ opacity: 0, y: 10, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: 10, height: 0 }}
              className="mb-3"
            >
              <div className="relative inline-block group">
                <img src={selectedImage.url} alt="Preview" className="h-24 w-24 rounded-2xl border-2 border-primary object-cover shadow-lg" />
                <button 
                  onClick={() => setSelectedImage(null)}
                  className="absolute -top-2 -right-2 bg-surface text-on-surface p-1.5 rounded-full shadow-xl border border-outline-variant hover:bg-error hover:text-white hover:border-error transition-all opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                >
                  <X size={14} strokeWidth={3} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
        <div className="flex items-center gap-2 bg-surface-container-low p-2.5 rounded-2xl border border-outline-variant focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all shadow-inner">
          
          {/* File Inputs (Hidden) */}
          <input 
            type="file" 
            accept="image/*" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
          />
          <input 
            type="file" 
            accept="image/*" 
            capture="environment"
            ref={cameraInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
          />

          {/* Action Buttons */}
          <button 
            onClick={() => cameraInputRef.current?.click()}
            className="p-2.5 text-on-surface-variant hover:text-primary hover:bg-primary/10 rounded-xl transition-colors"
            title="Take Photo Diagnosis"
          >
            <Camera size={20} />
          </button>
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="p-2.5 text-on-surface-variant hover:text-primary hover:bg-primary/10 rounded-xl transition-colors"
            title="Upload Graph or Image"
          >
            <ImageIcon size={20} />
          </button>

          <input 
            type="text" 
            placeholder={
              mode === 'Agriculture' ? "Ask about soil, crops, or upload a leaf photo..." :
              mode === 'Market' ? "Ask about prices, or upload a market graph..." :
              mode === 'Research' ? "Search studies and recent agricultural papers..." :
              "Ask anything or attach a photo..."
            }
            className="flex-1 bg-transparent px-2 md:px-4 py-2 text-[15px] font-medium outline-none text-on-surface placeholder:text-on-surface-variant"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
          <button 
            onClick={handleSend}
            disabled={(!input.trim() && !selectedImage) || loading}
            className="bg-primary text-on-primary p-3 rounded-xl hover:bg-primary-container hover:text-on-primary-container transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:shadow-none disabled:bg-surface-variant disabled:text-on-surface-variant shrink-0"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

function Suggestion({ text, icon, onClick }: { text: string; icon: React.ReactNode; onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="flex items-center gap-2 px-4 py-2.5 bg-surface border border-outline-variant rounded-xl text-xs font-bold text-on-surface hover:border-primary hover:text-primary hover:bg-primary/5 transition-all whitespace-nowrap shadow-sm hover:shadow-md"
    >
      {icon} {text}
    </button>
  );
}

