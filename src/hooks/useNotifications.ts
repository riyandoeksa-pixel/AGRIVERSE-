import { useState, useEffect } from 'react';
import { getToken, onMessage } from 'firebase/messaging';
import { getMessagingInstance } from '../lib/firebase';
import firebaseConfig from '../../firebase-applet-config.json';

export function useNotifications() {
  const [token, setToken] = useState<string | null>(null);
  const [permission, setPermission] = useState<NotificationPermission>(
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );

  const requestPermission = async () => {
    if (typeof Notification === 'undefined') return false;
    
    try {
      const status = await Notification.requestPermission();
      setPermission(status);
      
      if (status === 'granted') {
        const messaging = await getMessagingInstance();
        if (messaging) {
          const currentToken = await getToken(messaging, {
            vapidKey: (firebaseConfig as any).vapidKey || 'YOUR_PUBLIC_VAPID_KEY_HERE',
          });
          if (currentToken) {
            setToken(currentToken);
            console.log('FCM Token:', currentToken);
            // In a real app, you'd save this token to Firestore for the user
          }
        }
      }
      return status === 'granted';
    } catch (error) {
      console.error('An error occurred while requesting permission ', error);
      return false;
    }
  };

  useEffect(() => {
    let unsubscribe: () => void;

    const setupListener = async () => {
      const messaging = await getMessagingInstance();
      if (messaging) {
        unsubscribe = onMessage(messaging, (payload) => {
          console.log('Message received. ', payload);
          // Show a foreground notification or update UI
          if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            new Notification(payload.notification?.title || 'New Alert', {
              body: payload.notification?.body,
              icon: '/icons/icon-192x192.png', // Update to your app icon path
            });
          }
        });
      }
    };

    setupListener();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  return { permission, token, requestPermission };
}
