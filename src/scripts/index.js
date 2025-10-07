// src/scripts/index.js

import '../styles/main.css';
import App from './app.js';
import { startViewTransition } from './utils/view-transition.js';
import Auth from './data/auth.js';
import NotificationHelper from './utils/notification-helper.js';
import SyncHelper from './utils/sync-helper.js';

// Inisialisasi Aplikasi Utama
const app = new App({
  content: document.querySelector('#main-content'),
});

// --- FUNGSI-FUNGSI UNTUK UPDATE UI ---
// (Fungsi-fungsi ini aman didefinisikan di luar karena hanya akan dipanggil nanti)

const updateLoginStatusUI = () => {
  const homeLink = document.querySelector('#home-link');
  const addStoryLink = document.querySelector('#add-story-link');
  const savedLink = document.querySelector('#saved-link');
  const notificationButton = document.querySelector('#notification-toggle-button');
  const loginLink = document.querySelector('#login-link');
  const registerLink = document.querySelector('#register-link');
  const logoutButton = document.querySelector('#logout-button');
  const isLoggedIn = Auth.isUserLoggedIn();

  // Tambahkan pengecekan null untuk keamanan tambahan
  if (homeLink) homeLink.style.display = isLoggedIn ? 'inline-block' : 'none';
  if (addStoryLink) addStoryLink.style.display = isLoggedIn ? 'inline-block' : 'none';
  if (savedLink) savedLink.style.display = isLoggedIn ? 'inline-block' : 'none';
  if (notificationButton) notificationButton.style.display = isLoggedIn ? 'inline-block' : 'none';
  if (logoutButton) logoutButton.style.display = isLoggedIn ? 'inline-block' : 'none';
  if (loginLink) loginLink.style.display = !isLoggedIn ? 'inline-block' : 'none';
  if (registerLink) registerLink.style.display = !isLoggedIn ? 'inline-block' : 'none';
};

const updateBellIcon = (isSubscribed) => {
  const notificationButton = document.querySelector('#notification-toggle-button');
  if (notificationButton) {
    if (isSubscribed) {
      notificationButton.innerHTML = '🔕';
      notificationButton.title = 'Unsubscribe Notifications';
    } else {
      notificationButton.innerHTML = '🔔';
      notificationButton.title = 'Subscribe Notifications';
    }
  }
};

// --- EVENT LISTENERS UTAMA UNTUK APLIKASI ---

window.addEventListener('hashchange', () => {
  startViewTransition(() => app.renderPage());
});

// ✅ PERBAIKAN: Semua logika yang membutuhkan elemen DOM dipindahkan ke dalam 'load'
window.addEventListener('load', async () => {
  // -- Event Listeners untuk Interaksi Pengguna --
  const logoutButton = document.querySelector('#logout-button');
  logoutButton.addEventListener('click', () => {
    Auth.logout();
    window.location.hash = '#/login';
    window.dispatchEvent(new Event('auth-changed'));
  });

  const notificationButton = document.querySelector('#notification-toggle-button');
  notificationButton.addEventListener('click', async () => {
    try {
      const isSubscribed = await NotificationHelper.isSubscribed();
      if (isSubscribed) {
        await NotificationHelper.unsubscribe();
        alert('Notifications Unsubscribed!');
      } else {
        await NotificationHelper.subscribe();
        alert('Notifications Subscribed!');
      }
      updateBellIcon(!isSubscribed);
    } catch (error) {
      alert(`Operation failed: ${error.message}`);
    }
  });

  const hamburgerButton = document.querySelector('#hamburger-button');
  const navMenu = document.querySelector('#nav-menu');
  if (hamburgerButton && navMenu) {
    hamburgerButton.addEventListener('click', (event) => {
      event.stopPropagation();
      hamburgerButton.classList.toggle('open');
      navMenu.classList.toggle('open');
    });

    navMenu.addEventListener('click', (event) => {
      if (event.target.tagName === 'A' || event.target.tagName === 'BUTTON') {
        hamburgerButton.classList.remove('open');
        navMenu.classList.remove('open');
      }
    });
  }

  const skipLink = document.querySelector('.skip-link');
  const mainContent = document.querySelector('#main-content');
  skipLink.addEventListener('click', (event) => {
    event.preventDefault();
    mainContent.focus();
  });
  
  // -- Inisialisasi Halaman & Data --
  updateLoginStatusUI();
  app.renderPage();
  SyncHelper.sync();
  
  const isSubscribed = await NotificationHelper.isSubscribed();
  updateBellIcon(isSubscribed);

  // -- Registrasi Service Worker --
  if ('serviceWorker' in navigator) {
    const { Workbox } = require('workbox-window');
    const wb = new Workbox('/sw.bundle.js');
    wb.register();
    console.log('Service Worker registered for testing.');
  }
});

window.addEventListener('auth-changed', () => {
  updateLoginStatusUI();
});

window.addEventListener('online', () => {
  console.log('Back online, syncing data...');
  SyncHelper.sync();
});