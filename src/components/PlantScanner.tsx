import React, { useState, useRef } from 'react';
import { Camera, Upload, AlertTriangle, Sprout, ShoppingCart, Info, ScanLine, X, ImageIcon, CheckCircle, Wifi, Cloud, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';

type ScanMode = 'disease' | 'variety' | 'harvest';

interface ScanResult {
  markdown: string;
}

export default function PlantScanner() {
  const [activeMode, setActiveMode] = useState<ScanMode>('disease');
  const [selectedImage, setSelectedImage] = useState<{ url: string; file: File; base64: string } | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleImageCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setSelectedImage({
        url: URL.createObjectURL(file),
        file,
        base64
      });
      // Reset scan result when new image is uploaded
      setScanResult(null);
    };
    reader.readAsDataURL(file);
  };

  const startScan = async () => {
    if (!selectedImage) return;

    setIsScanning(true);
    setScanResult(null);

    try {
      const mimeType = selectedImage.file.type;
      const imageData = selectedImage.base64.split(',')[1];
      
      let specializedPrompt = "";
      switch (activeMode) {
        case 'disease':
          specializedPrompt = "Identify any diseases, pests, or deficiencies in this plant image. Provide severity level and actionable treatment recommendations.";
          break;
        case 'variety':
          specializedPrompt = "Identify the specific plant and variety in this image. Provide its nutritional value and current estimated market price.";
          break;
        case 'harvest':
          specializedPrompt = "Analyze this crop image for harvest readiness. Estimate its ripeness, quality grade, optimal harvest window, and estimated weight if possible.";
          break;
      }

      // We'll reuse the chat endpoint, but pass the specific scanner prompt 
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: specializedPrompt,
          imageData,
          mimeType,
          mode: 'Agriculture' // We reuse Agriculture mode context but override prompt via input
        }),
      });

      if (!response.ok) {
         throw new Error("Failed to scan image");
      }

      const data = await response.json();
      setScanResult({ markdown: data.response });

    } catch (error) {
      console.error(error);
      setScanResult({ markdown: "Error connecting to Cloud AI servers. Please try again." });
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 bg-primary text-white p-6 rounded-[24px] shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
           <Cloud size={140} />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
             <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md">
                <ScanLine size={24} className="text-white" />
             </div>
             <h1 className="headline-lg text-white">Cloud Plant Scanner</h1>
          </div>
          <p className="body-md text-white/80 max-w-lg mt-2">
            Powerful Cloud AI processing for instant disease detection, plant identification, and harvest readiness checks with high accuracy.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 relative z-10 w-fit">
           <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
           <span className="text-xs font-bold uppercase tracking-widest text-white/90">AI Servers Online</span>
        </div>
      </section>

      {/* Mode Selection */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-3">
         <button 
           onClick={() => setActiveMode('disease')}
           className={`p-4 rounded-2xl border text-left transition-all ${activeMode === 'disease' ? 'bg-error-container text-on-error-container border-error shadow-md' : 'bg-surface border-outline-variant hover:border-error/50 relative overflow-hidden group'}`}
         >
            <div className="flex items-center gap-3 mb-2">
               <AlertTriangle size={20} className={activeMode === 'disease' ? 'text-error' : 'text-on-surface-variant group-hover:text-error transition-colors'} />
               <h3 className="font-bold text-sm">Disease Detection</h3>
            </div>
            <p className="text-xs font-medium opacity-80">Identify pests & disease severity instantly</p>
         </button>
         
         <button 
           onClick={() => setActiveMode('variety')}
           className={`p-4 rounded-2xl border text-left transition-all ${activeMode === 'variety' ? 'bg-primary-container text-on-primary-container border-primary shadow-md' : 'bg-surface border-outline-variant hover:border-primary/50 relative overflow-hidden group'}`}
         >
            <div className="flex items-center gap-3 mb-2">
               <Sprout size={20} className={activeMode === 'variety' ? 'text-primary' : 'text-on-surface-variant group-hover:text-primary transition-colors'} />
               <h3 className="font-bold text-sm">Plant & Variety</h3>
            </div>
            <p className="text-xs font-medium opacity-80">Identify type, nutrition & market price</p>
         </button>

         <button 
           onClick={() => setActiveMode('harvest')}
           className={`p-4 rounded-2xl border text-left transition-all ${activeMode === 'harvest' ? 'bg-secondary-container text-on-secondary-container border-secondary shadow-md' : 'bg-surface border-outline-variant hover:border-secondary/50 relative overflow-hidden group'}`}
         >
            <div className="flex items-center gap-3 mb-2">
               <ShoppingCart size={20} className={activeMode === 'harvest' ? 'text-secondary' : 'text-on-surface-variant group-hover:text-secondary transition-colors'} />
               <h3 className="font-bold text-sm">Harvest Readiness</h3>
            </div>
            <p className="text-xs font-medium opacity-80">Check ripeness & optimal harvest window</p>
         </button>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         {/* Upload / Capture Section */}
         <section className="bg-surface rounded-3xl p-6 border border-outline-variant shadow-sm flex flex-col items-center justify-center min-h-[400px]">
            <AnimatePresence mode="wait">
               {selectedImage ? (
                  <motion.div 
                     key="preview"
                     initial={{ opacity: 0, scale: 0.95 }}
                     animate={{ opacity: 1, scale: 1 }}
                     exit={{ opacity: 0, scale: 0.95 }}
                     className="w-full flex items-center justify-center relative"
                  >
                     <img src={selectedImage.url} alt="To be scanned" className="max-h-[350px] w-auto rounded-xl shadow-lg border-4 border-white object-contain" />
                     <button 
                        onClick={() => { setSelectedImage(null); setScanResult(null); }}
                        className="absolute top-2 right-2 bg-black/50 text-white p-2 rounded-full hover:bg-error transition-colors shadow-lg backdrop-blur-sm"
                     >
                        <X size={20} />
                     </button>
                  </motion.div>
               ) : (
                  <motion.div 
                     key="upload"
                     initial={{ opacity: 0 }}
                     animate={{ opacity: 1 }}
                     exit={{ opacity: 0 }}
                     className="w-full h-full flex flex-col items-center justify-center gap-4 text-center p-8 border-2 border-dashed border-outline-variant rounded-2xl bg-surface-container-lowest"
                  >
                     <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-2">
                        <ScanLine size={40} />
                     </div>
                     <div>
                        <h3 className="font-bold text-lg text-on-surface mb-1">Take a High Quality Photo</h3>
                        <p className="text-on-surface-variant text-sm max-w-xs mx-auto">Ensure the leaf, fruit, or plant is well-lit and centered for maximum AI accuracy.</p>
                     </div>

                     <div className="flex gap-3 mt-4 w-full max-w-xs">
                        <button 
                           onClick={() => cameraInputRef.current?.click()}
                           className="flex-1 bg-primary text-white py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-primary-container hover:text-on-primary-container transition-all shadow-md"
                        >
                           <Camera size={18} /> Camera
                        </button>
                        <button 
                           onClick={() => fileInputRef.current?.click()}
                           className="flex-1 bg-white text-on-surface-variant border border-outline-variant py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:border-primary/50 hover:text-primary transition-all shadow-sm"
                        >
                           <ImageIcon size={18} /> Gallery
                        </button>
                     </div>
                  </motion.div>
               )}
            </AnimatePresence>

            <input 
               type="file" 
               accept="image/*" 
               capture="environment" 
               className="hidden" 
               ref={cameraInputRef} 
               onChange={handleImageCapture}
            />
            <input 
               type="file" 
               accept="image/*" 
               className="hidden" 
               ref={fileInputRef} 
               onChange={handleImageCapture}
            />

            {selectedImage && !scanResult && !isScanning && (
               <motion.button 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={startScan}
                  className="w-full mt-6 bg-primary text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-primary-container hover:text-on-primary-container transition-all shadow-lg text-lg label-caps"
               >
                  <Cloud size={20} /> INITIATE CLOUD SCAN
               </motion.button>
            )}

            {isScanning && (
               <div className="w-full mt-6 flex flex-col items-center justify-center p-4 bg-surface-container-lowest rounded-xl border border-primary/20">
                  <RefreshCw className="animate-spin text-primary mb-3" size={32} />
                  <p className="font-bold text-primary tracking-widest text-sm uppercase">Cloud AI Processing...</p>
                  <p className="text-xs text-on-surface-variant mt-1">Cross-referencing global databases</p>
               </div>
            )}
         </section>

         {/* Results Section */}
         <section className={`bg-surface rounded-3xl p-6 border transition-all duration-500 shadow-sm ${scanResult ? 'border-primary/50' : 'border-outline-variant/30 opacity-50 block'}`}>
            <h2 className="headline-sm text-on-surface mb-4 flex items-center gap-2 border-b border-outline-variant pb-4">
               <CheckCircle size={24} className={scanResult ? 'text-primary' : 'text-on-surface-variant'} /> 
               Analysis Results
            </h2>
            
            {!scanResult ? (
               <div className="h-[250px] flex flex-col items-center justify-center text-center text-on-surface-variant">
                  <ScanLine size={48} className="mb-4 opacity-20" />
                  <p className="font-medium text-sm">Upload a photo and initiate scan<br/>to see detailed AI results here.</p>
               </div>
            ) : (
               <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="prose prose-sm md:prose-base prose-green max-w-none text-on-surface whitespace-pre-wrap !leading-relaxed"
               >
                  <div className="markdown-body">
                     <ReactMarkdown>{scanResult.markdown}</ReactMarkdown>
                  </div>
               </motion.div>
            )}
         </section>
      </div>

    </div>
  );
}
