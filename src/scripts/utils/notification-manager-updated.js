/**
 * Notification Manager untuk mengelola Push Notifications
 * Menangani subscription, unsubscription, dan permission management
 */

import { subscribeNotification, unsubscribeNotification } from '../data/api.js';
import NotificationDisplay from './notification-display.js';

const VAPID_PUBLIC_KEY = 'BCCs2eonMI-6H2ctvFaWg-UYdDv387Vno_bzUzALpB442r2lCnsHmtrx8biyPi_E-1fSGABK_Qs_GlvPoJJqxbk';

class NotificationManager {
  constructor() {
    this.isSupported = 'serviceWorker' in navigator && 'PushManager' in window;
    this.subscription = null;
    this.isSubscribed = false;
  }

  /**
   * Inisialisasi notification manager
   */
  async init() {
    if (!this.isSupported) {
      console.warn('Push notifications are not supported in this browser');
      return false;
    }

    try {
      // Register service worker
      const registration = await navigator.serviceWorker.register('/sw.js');
      console.log('Service Worker registered successfully:', registration);

      // Check existing subscription
      this.subscription = await registration.pushManager.getSubscription();
      this.isSubscribed = this.subscription !== null;

      // Listen for subscription changes
      registration.addEventListener('updatefound', () => {
        console.log('Service Worker: New version found');
      });

      return true;
    } catch (error) {
      console.error('Service Worker registration failed:', error);
      return false;
    }
  }

  /**
   * Request notification permission
   */
  async requestPermission() {
    if (!this.isSupported) return false;

    try {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    } catch (error) {
      console.error('Permission request failed:', error);
      return false;
    }
  }

  /**
   * Subscribe to push notifications
   */
  async subscribe() {
    if (!this.isSupported) {
      throw new Error('Push notifications are not supported');
    }

    try {
      const hasPermission = await this.requestPermission();
      if (!hasPermission) {
        throw new Error('Notification permission denied');
      }

      const registration = await navigator.serviceWorker.ready;

      // Convert VAPID key from base64 to Uint8Array
      const vapidKey = this._urlBase64ToUint8Array(VAPID_PUBLIC_KEY);

      this.subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: vapidKey,
      });

      this.isSubscribed = true;

      // Send subscription to server
      const token = localStorage.getItem('token');
      if (token) {
        await this._sendSubscriptionToServer(token);
      }

      console.log('Successfully subscribed to push notifications');
      return this.subscription;
    } catch (error) {
      console.error('Subscription failed:', error);
      this.isSubscribed = false;
      throw error;
    }
  }

  /**
   * Unsubscribe from push notifications
   */
  async unsubscribe() {
    if (!this.subscription) {
      console.log('No subscription found');
      return;
    }

    try {
      const success = await this.subscription.unsubscribe();
      if (success) {
        this.isSubscribed = false;
        this.subscription = null;

        // Send unsubscribe to server
        const token = localStorage.getItem('token');
        if (token) {
          await this._sendUnsubscribeToServer(token);
        }

        console.log('Successfully unsubscribed from push notifications');
      }
    } catch (error) {
      console.error('Unsubscription failed:', error);
      throw error;
    }
  }

  /**
   * Check if notifications are supported and enabled
   */
  isNotificationSupported() {
    return this.isSupported && Notification.permission === 'granted';
  }

  /**
   * Get current subscription status
   */
  getSubscriptionStatus() {
    return {
      isSupported: this.isSupported,
      isSubscribed: this.isSubscribed,
      permission: Notification.permission,
      subscription: this.subscription,
    };
  }

  /**
   * Send subscription to server
   */
  async _sendSubscriptionToServer(token) {
    if (!this.subscription) return;

    try {
      const subscriptionData = {
        endpoint: this.subscription.endpoint,
        keys: {
          p256dh: this._arrayBufferToBase64(this.subscription.getKey('p256dh')),
          auth: this._arrayBufferToBase64(this.subscription.getKey('auth')),
        },
      };

      await subscribeNotification(subscriptionData, token);
      console.log('Subscription sent to server successfully');
    } catch (error) {
      console.error('Failed to send subscription to server:', error);
      throw error;
    }
  }

  /**
   * Send unsubscribe to server
   */
  async _sendUnsubscribeToServer(token) {
    if (!this.subscription) return;

    try {
      const subscriptionData = {
        endpoint: this.subscription.endpoint,
      };

      await unsubscribeNotification(subscriptionData, token);
      console.log('Unsubscription sent to server successfully');
    } catch (error) {
      console.error('Failed to send unsubscription to server:', error);
      throw error;
    }
  }

  /**
   * Convert VAPID key from base64 to Uint8Array
   */
  _urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }

  /**
   * Convert ArrayBuffer to base64
   */
  _arrayBufferToBase64(buffer) {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  }

  /**
   * Show test notification
   */
  async showTestNotification() {
    if (!this.isNotificationSupported()) {
      throw new Error('Notifications are not supported or not permitted');
    }

    const options = {
      body: 'Ini adalah notifikasi percobaan dari Cerita Kuliner',
      icon: '/images/logo.png',
      badge: '/images/logo.png',
      tag: 'test-notification',
      requireInteraction: true,
    };

    const registration = await navigator.serviceWorker.ready;
    const notification = registration.showNotification('Test Notification', options);

    // Save notification to display
    NotificationDisplay.saveNotification({
      title: 'Test Notification',
      body: 'Ini adalah notifikasi percobaan dari Cerita Kuliner',
      icon: '/images/logo.png',
      type: 'test'
    });

    return notification;
  }

  /**
   * Show story notification
   */
  async showStoryNotification(storyData) {
    if (!this.isNotificationSupported()) {
      console.warn('Cannot show notification: not supported or not permitted');
      return;
    }

    const options = {
      body: `Anda telah membuat story baru dengan deskripsi: ${storyData.description}`,
      icon: '/images/logo.png',
      badge: '/images/logo.png',
      tag: 'story-notification',
      requireInteraction: true,
      data: {
        storyId: storyData.id,
        url: `#/story-detail/${storyData.id}`
      }
    };

    const registration = await navigator.serviceWorker.ready;
    const notification = registration.showNotification('Story berhasil dibuat', options);

    // Save notification to display
    NotificationDisplay.saveNotification({
      title: 'Story berhasil dibuat',
      body: `Anda telah membuat story baru dengan deskripsi: ${storyData.description}`,
      icon: '/images/logo.png',
      type: 'story'
    });

    return notification;
  }
}

export default NotificationManager;
