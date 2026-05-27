import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, AlertTriangle, Bug, CloudRain, Info, CheckCircle2 } from 'lucide-react';

export interface Notification {
  id: string;
  title: string;
  body: string;
  type: 'alert' | 'info' | 'success' | 'pest' | 'weather' | 'market' | 'news';
  time: string;
  read: boolean;
}

interface NotificationTrayProps {
  notifications: Notification[];
  isOpen: boolean;
  onClose: () => void;
  onMarkAsRead: (id: string) => void;
}

export default function NotificationTray({ notifications, isOpen, onClose, onMarkAsRead }: NotificationTrayProps) {
  const getIcon = (type: Notification['type']) => {
    switch (type) {
      case 'alert': return <AlertTriangle className="text-error" size={18} />;
      case 'pest': return <Bug className="text-amber-600" size={18} />;
      case 'weather': return <CloudRain className="text-primary" size={18} />;
      case 'market': return <CheckCircle2 className="text-emerald-600" size={18} />;
      case 'news': return <Info className="text-blue-500" size={18} />;
      case 'success': return <CheckCircle2 className="text-primary" size={18} />;
      default: return <Info className="text-on-surface-variant" size={18} />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/5 backdrop-blur-sm z-50" 
          />
          
          {/* Panel */}
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-sm bg-white shadow-2xl z-[60] flex flex-col"
          >
            <div className="p-6 border-b border-outline-variant flex items-center justify-between">
              <div>
                <h2 className="headline-sm text-primary">Notifications</h2>
                <p className="text-[10px] label-caps text-on-surface-variant font-black mt-1">
                  {notifications.filter(n => !n.read).length} UNREAD ALERTS
                </p>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-surface-container rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-3 custom-scrollbar">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center p-8 opacity-40">
                  <Info size={48} className="mb-4" />
                  <p className="font-bold">All caught up!</p>
                  <p className="text-sm">No new notifications at this time.</p>
                </div>
              ) : (
                notifications.map((n) => (
                  <motion.div
                    key={n.id}
                    layout
                    className={`p-4 rounded-2xl border transition-all cursor-pointer group relative ${
                      n.read ? 'bg-white border-outline-variant/30 opacity-70' : 'bg-surface-container-low border-primary/20 shadow-sm'
                    }`}
                    onClick={() => onMarkAsRead(n.id)}
                  >
                    {!n.read && (
                      <div className="absolute top-4 right-4 w-2 h-2 bg-primary rounded-full" />
                    )}
                    <div className="flex gap-4">
                      <div className={`p-2 rounded-xl shrink-0 h-fit ${
                        n.type === 'alert' ? 'bg-error-container/20' : 
                        n.type === 'pest' ? 'bg-amber-100' : 
                        n.type === 'market' ? 'bg-emerald-100' :
                        n.type === 'news' ? 'bg-blue-100' : 'bg-primary/10'
                      }`}>
                        {getIcon(n.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-sm text-on-surface mb-0.5 line-clamp-1">{n.title}</h4>
                        <p className="text-xs text-on-surface-variant leading-relaxed line-clamp-2">
                          {n.body}
                        </p>
                        <span className="text-[9px] label-caps text-on-surface-variant font-medium mt-2 block opacity-60">
                          {n.time}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            <div className="p-6 border-t border-outline-variant bg-surface/30">
              <button className="w-full py-3 bg-primary text-white label-caps text-[11px] rounded-xl hover:bg-primary-container transition-all">
                Mark All as Read
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
