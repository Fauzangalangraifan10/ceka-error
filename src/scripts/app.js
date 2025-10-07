// src/scripts/app.js

import { detectRoute } from './routes/routes.js';

class App {
  constructor({ content }) {
    this._content = content;
  }

  async renderPage() {
    try {
      const Page = detectRoute();
      
      // ✅ PERBAIKAN: Pastikan halaman yang terdeteksi valid
      if (!Page) {
        throw new Error('Page not found from route detection.');
      }
      
      console.log('Navigating to:', window.location.hash || '#/');

      const renderedContent = await Page.render();
      this._content.innerHTML = renderedContent;

      if (typeof Page.afterRender === 'function') {
        await Page.afterRender();
      }
    } catch (error) {
      console.error('Render error:', error);
      this._content.innerHTML = `
        <div class="container">
          <h2>Halaman tidak ditemukan</h2>
          <p>Terjadi kesalahan saat memuat halaman. Silakan coba lagi nanti.</p>
        </div>
      `;
    }
  }
}

export default App;