import React, { useState } from 'react';
import { auth } from '../lib/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider,
  FacebookAuthProvider
} from 'firebase/auth';
import { Phone, Lock, ArrowRight, Github } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (providerName: 'google' | 'facebook') => {
    setLoading(true);
    setError(null);
    try {
      const provider = providerName === 'google' 
        ? new GoogleAuthProvider() 
        : new FacebookAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      setError(err.message || `Failed to sign in with ${providerName}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen flex items-center justify-center p-4 md:p-10 relative overflow-hidden font-manrope">
      {/* Decorative Background Elements */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-20 hidden md:block">
        <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-primary-fixed filter blur-[100px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-secondary-fixed filter blur-[100px]"></div>
      </div>

      {/* Main Container */}
      <motion.main 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[440px] z-10 glass-panel rounded-[24px] overflow-hidden border border-outline-variant/30 flex flex-col"
      >
        {/* Header / Logo Area */}
        <div className="pt-16 px-8 pb-6 text-center">
          <h1 className="font-h1 text-4xl font-bold text-primary tracking-tight mb-2 uppercase">AGRIVERSE</h1>
          <p className="text-base text-on-surface-variant">Welcome back to your digital farm.</p>
        </div>

        {/* Form Area */}
        <div className="px-8 pb-16 flex-grow flex flex-col">
          {/* Tabs */}
          <div className="flex border-b border-surface-variant mb-6">
            <button 
              onClick={() => setIsLogin(true)}
              className={`flex-1 pb-4 font-label-caps text-xs font-bold tracking-widest transition-all ${isLogin ? 'text-primary border-b-2 border-primary' : 'text-on-surface-variant hover:text-primary'}`}
            >
              SIGN IN
            </button>
            <button 
              onClick={() => setIsLogin(false)}
              className={`flex-1 pb-4 font-label-caps text-xs font-bold tracking-widest transition-all ${!isLogin ? 'text-primary border-b-2 border-primary' : 'text-on-surface-variant hover:text-primary'}`}
            >
              CREATE ACCOUNT
            </button>
          </div>

          <form onSubmit={handleAuth} className="space-y-6 flex-grow flex flex-col">
            <AnimatePresence mode="wait">
              <motion.div
                key={isLogin ? 'login' : 'signup'}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {/* Email Input */}
                <div>
                  <label className="block text-sm text-on-surface mb-2 font-medium" htmlFor="email">
                    Phone Number or Email
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-outline">
                      <Phone size={20} />
                    </span>
                    <input 
                      className="w-full pl-[48px] pr-4 py-4 bg-surface-container-low border-none rounded-xl focus:ring-2 focus:ring-primary focus:bg-white transition-all text-sm" 
                      id="email" 
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your detail"
                      required
                    />
                  </div>
                </div>

                {/* Password Input */}
                <div>
                  <label className="block text-sm text-on-surface mb-2 font-medium" htmlFor="password">
                    Password
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-outline">
                      <Lock size={20} />
                    </span>
                    <input 
                      className="w-full pl-[48px] pr-4 py-4 bg-surface-container-low border-none rounded-xl focus:ring-2 focus:ring-primary focus:bg-white transition-all text-sm" 
                      id="password" 
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                    />
                  </div>
                </div>

                {/* Forgot Password / Remember Me */}
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input className="w-4 h-4 rounded text-primary focus:ring-primary border-outline-variant bg-white" type="checkbox"/>
                    <span className="text-xs text-on-surface-variant group-hover:text-primary transition-colors">Remember me</span>
                  </label>
                  <button type="button" className="text-xs text-primary font-semibold hover:underline">
                    Forgot password?
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>

            {error && (
              <p className="text-error text-xs font-bold text-center bg-error-container p-2 rounded-lg border border-error-container/20">
                {error}
              </p>
            )}

            {/* Primary Action */}
            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-white font-h1 text-lg font-semibold py-4 rounded-xl hover:bg-primary-container transition-all active:scale-[0.98] flex items-center justify-center gap-2 shadow-lg shadow-primary/10 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  {isLogin ? 'Sign In' : 'Join Network'}
                  <ArrowRight size={20} />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative flex items-center my-8">
            <div className="flex-grow border-t border-surface-variant"></div>
            <span className="flex-shrink-0 mx-4 font-label-caps text-[10px] font-bold text-outline uppercase tracking-widest">OR CONTINUE WITH</span>
            <div className="flex-grow border-t border-surface-variant"></div>
          </div>

          {/* Social Logins */}
          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => handleSocialLogin('google')}
              className="flex items-center justify-center gap-2 py-3 px-4 border border-outline-variant rounded-xl hover:bg-surface-container-low transition-colors text-sm font-medium"
            >
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="G" />
              Google
            </button>
            <button 
              onClick={() => handleSocialLogin('facebook')}
              className="flex items-center justify-center gap-2 py-3 px-4 border border-outline-variant rounded-xl hover:bg-surface-container-low transition-colors text-sm font-medium"
            >
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/facebook.svg" className="w-5 h-5" alt="F" />
              Facebook
            </button>
          </div>

          <p className="text-center text-[10px] text-on-surface-variant mt-10 font-medium font-manrope">
            By continuing, you agree to AGRIVERSE's <br />
            <button className="text-primary font-bold hover:underline">Terms of Service</button> and <button className="text-primary font-bold hover:underline">Privacy Policy</button>.
          </p>
        </div>
      </motion.main>
    </div>
  );
}
