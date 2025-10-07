// src/scripts/data/story-api.js
import Auth from './auth.js';

const API_ENDPOINT = 'https://story-api.dicoding.dev/v1';

const StoryAPI = {
  // === AUTHENTICATION ===
  async register({ name, email, password }) {
    const response = await fetch(`${API_ENDPOINT}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    return response.json();
  },

  async login({ email, password }) {
    const response = await fetch(`${API_ENDPOINT}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    return response.json();
  },

  // === STORIES ===
  async getAllWithLocation() {
    if (!Auth.isUserLoggedIn()) {
      return []; // Jangan fetch jika belum login
    }

    try {
      const response = await fetch(`${API_ENDPOINT}/stories?location=1`, {
        headers: {
          Authorization: `Bearer ${Auth.getToken()}`,
        },
        cache: 'reload',
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const responseJson = await response.json();
      return responseJson.listStory;
    } catch (error) {
      console.error('Failed to fetch stories:', error);
      return [];
    }
  },

  async addNewStory(formData) {
    if (!Auth.isUserLoggedIn()) {
      return { error: true, message: 'You must be logged in' };
    }

    try {
      const response = await fetch(`${API_ENDPOINT}/stories`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${Auth.getToken()}`,
        },
        body: formData,
      });

      return response.json();
    } catch (error) {
      console.error('Failed to add new story:', error);
      return { error: true, message: error.message };
    }
  },

  // === STORY DETAIL ===
  async getStoryDetail(id) {
    if (!Auth.isUserLoggedIn()) {
      return null;
    }

    try {
      // Baris ini sudah benar, menggunakan ID dinamis dari parameter.
      const response = await fetch(`${API_ENDPOINT}/stories/${id}`, {
        headers: {
          Authorization: `Bearer ${Auth.getToken()}`,
        },
        cache: 'reload',
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const responseJson = await response.json();
      return responseJson.story;
    } catch (error) {
      console.error('Failed to fetch story detail:', error);
      return null;
    }
  },

  // === NOTIFICATIONS === (Opsional, jika Anda menggunakannya)
  async subscribePushNotification(subscription) {
    if (!Auth.isUserLoggedIn()) return;

    try {
      const subscriptionJson = subscription.toJSON();
      const payload = {
        endpoint: subscriptionJson.endpoint,
        keys: {
          p256dh: subscriptionJson.keys.p256dh,
          auth: subscriptionJson.keys.auth,
        },
      };

      const response = await fetch(`${API_ENDPOINT}/notifications/subscribe`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${Auth.getToken()}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Gagal subscribe notifikasi: ${response.status}`);
      }

      console.log('Subscription notifikasi berhasil dikirim ke server.');
    } catch (error) {
      console.error('Error saat mengirim subscription:', error);
    }
  },
};

export default StoryAPI;