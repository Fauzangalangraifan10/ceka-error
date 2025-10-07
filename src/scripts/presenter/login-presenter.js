// src/scripts/presenter/login-presenter.js

import Auth from '../data/auth.js';
import NotificationHelper from '../utils/notification-helper.js';

class LoginPresenter {
  constructor({ view, model }) {
    this._view = view;
    this._model = model;
  }

  async handleFormSubmit(form) {
    const email = form.elements.email.value;
    const password = form.elements.password.value;

    if (!email || !password) {
      this._view.showFeedback('Email and password are required.', true);
      return;
    }

    this._view.toggleSubmitButton(true);
    this._view.showFeedback('Logging in...', false);

    try {
      const response = await this._model.login({ email, password });
      if (response.error) {
        throw new Error(response.message);
      }

      Auth.login(response.loginResult.token);
      await this._initNotification();
      
      // ✅ PERBAIKAN: Aktifkan kembali tombol sebelum navigasi. Ini mencegah UI macet.
      this._view.toggleSubmitButton(false);

      // Pindahkan dua baris ini ke paling akhir untuk alur yang lebih baik
      window.location.hash = '#/';
      window.dispatchEvent(new Event('auth-changed', { bubbles: true }));

    } catch (error) {
      this._view.showFeedback(`Error: ${error.message}`, true);
      this._view.toggleSubmitButton(false);
    }
  }

  async _initNotification() {
    try {
      await NotificationHelper.init();
    } catch (error) {
      console.error('Failed to initialize push notification:', error.message);
    }
  }
}

export default LoginPresenter;