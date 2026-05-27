import React from 'react';

export default function SplashScreen() {
  const logoUrl = "/logo.png"; // User's uploaded logo

  return (
    <div className="h-screen w-screen m-0 bg-white flex justify-center items-center font-sans overflow-hidden relative">
      <div className="text-center flex flex-col items-center relative z-10">
        
        {/* Orbit Effect */}
        <div className="absolute w-[260px] h-[260px] border-2 border-dashed border-[#0096c8]/20 rounded-full animate-[rotate_10s_linear_infinite] pointer-events-none -top-12"></div>

        {/* LOGO */}
        <div className="relative z-20 w-[220px] opacity-0 animate-[fadeIn_1.2s_ease_forwards]">
          <img 
            src={logoUrl} 
            className="w-full h-auto" 
            alt="Agriverse Logo"
            referrerPolicy="no-referrer"
          />
        </div>

        {/* TAGLINE */}
        <div className="text-xs color-[#666] mt-2 font-medium tracking-wide opacity-0 animate-[fadeIn_1.5s_ease_forwards_0.8s]">
          Precision in the Field, Unity in the Network
        </div>

        {/* LOADING BAR */}
        <div className="w-[200px] h-[6px] bg-[#ddd] rounded-full mx-auto mt-6 mb-2 overflow-hidden">
          <div className="h-full w-0 bg-gradient-to-r from-primary to-primary-fixed animate-[load_2.5s_ease-in-out_forwards]"></div>
        </div>

        <div className="text-[12px] text-[#888] tracking-[2px] font-bold">LOADING...</div>
      </div>

      <style>{`
        @keyframes fadeIn {
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes floatLeaf {
          0% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(15deg); }
          100% { transform: translateY(0) rotate(0deg); }
        }

        @keyframes load {
          to { width: 100%; }
        }
      `}</style>
    </div>
  );
}

