// src/scripts/utils/notification-helper.js

import StoryAPI from '../data/story-api.js';

const VAPID_PUBLIC_KEY = 'BCCs2eonMI-6H2ctvFaWg-UYdDv387Vno_bzUzALpB442r2lCnsHmtrx8biyPi_E-1fSGABK_Qs_GlvPoJJqxbk';

const urlBase64ToUint8Array = (base64String) => {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
};

const NotificationHelper = {
  async isSubscribed() {
    const serviceWorker = await navigator.serviceWorker.ready;
    const subscription = await serviceWorker.pushManager.getSubscription();
    return !!subscription;
  },

  async subscribe() {
    if (!('Notification' in window) || !('PushManager' in window)) {
      throw new Error('Push Notification not supported in this browser.');
    }

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      throw new Error('Notification permission not granted.');
    }

    const serviceWorker = await navigator.serviceWorker.ready;
    let subscription = await serviceWorker.pushManager.getSubscription();

    if (!subscription) {
      subscription = await serviceWorker.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
      });
    }

    // ✅ PERBAIKAN: Bungkus pengiriman ke server dengan try...catch
    try {
      // Kirim subscription ke server API
      await StoryAPI.subscribePushNotification(subscription);
      console.log('Successfully subscribed and sent subscription to server.');
    } catch (error) {
      console.error('Failed to send subscription to server:', error);
      // Jika GAGAL kirim ke server (misal: offline), batalkan langganan di browser
      if (subscription) {
        await subscription.unsubscribe();
      }
      // Lempar error lagi agar bisa ditangkap oleh UI (di index.js) dan menampilkan alert
      throw new Error('Failed to send subscription to the server. Please check your internet connection.');
    }
    
    return subscription;
  },

  async unsubscribe() {
    const serviceWorker = await navigator.serviceWorker.ready;
    const subscription = await serviceWorker.pushManager.getSubscription();

    if (subscription) {
      await subscription.unsubscribe();
      console.log('Successfully unsubscribed from Push Notification.');
      return true;
    }
    return false;
  },
};

export default NotificationHelper;