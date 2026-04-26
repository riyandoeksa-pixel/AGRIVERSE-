import React from 'react';

export default function SplashScreen() {
  const logoUrl = "https://lh3.googleusercontent.com/aida/ADBb0ujTY5B72PTgidVE-4hX8oxbuvzed718TdonfciiudhHr7kssU8fQtA-7xxMRZxi9SeRPq7007hSREpjHCi4usKzaUL5R3gvSIhI5i2zEEaKgMz1SaV1Sl8ITWJDdjwjEJNUtH0NnoIgNDajmn3ma2jVwdq6MH8y9hxYgvoBu9oVaeMQ5GQGG2p-NOM5Hrr69Yu89MDbl6LgcMFZ4JXpN695l1za098gBbXplIe-25o3MDRiY0ZdRDGvIgQZdXCNwXeo8BJQQBo";

  return (
    <div className="h-screen w-screen m-0 bg-gradient-to-br from-[#f4f8fb] to-[#e9f5f0] flex justify-center items-center font-sans overflow-hidden relative">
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

        {/* Floating Leaves (using logo as asset) */}
        <img 
          src={logoUrl} 
          className="absolute leaf w-[25px] opacity-70 top-[10%] left-[20%] animate-[floatLeaf_6s_infinite_ease-in-out]" 
          style={{ animationDelay: '0s' }}
          alt=""
        />
        <img 
          src={logoUrl} 
          className="absolute leaf w-[20px] opacity-70 top-[70%] left-[75%] animate-[floatLeaf_6s_infinite_ease-in-out]" 
          style={{ animationDelay: '2s' }}
          alt=""
        />
        <img 
          src={logoUrl} 
          className="absolute leaf w-[18px] opacity-70 top-[30%] left-[80%] animate-[floatLeaf_6s_infinite_ease-in-out]" 
          style={{ animationDelay: '1s' }}
          alt=""
        />

        {/* TITLE */}
        <div className="mt-5 text-[32px] font-bold bg-gradient-to-r from-[#28a745] to-[#007bff] bg-clip-text text-transparent opacity-0 animate-[fadeIn_1.5s_ease_forwards_0.5s]">
          AGRIVERSE
        </div>
        
        {/* TAGLINE */}
        <div className="text-sm color-[#666] mt-2 opacity-0 animate-[fadeIn_1.5s_ease_forwards_0.8s]">
          Smart Agriculture. Sustainable Future.
        </div>

        {/* LOADING BAR */}
        <div className="w-[200px] height-[6px] bg-[#ddd] rounded-full mx-auto mt-6 mb-2 overflow-hidden">
          <div className="h-[6px] w-0 bg-gradient-to-r from-[#28a745] to-[#00c6ff] animate-[load_3s_ease_forwards]"></div>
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

