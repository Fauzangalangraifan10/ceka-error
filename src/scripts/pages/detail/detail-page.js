// src/scripts/view/pages/detail-page.js

import DetailPresenter from '../../presenter/detail-presenter.js';
import StoryAPI from '../../data/story-api.js';
import IndexedDBHelper from '../../data/indexeddb-helper.js';
import * as UrlParser from '../../routes/url-parser.js';

class DetailPage {
  constructor() {
    this._presenter = new DetailPresenter({
      view: this,
      storyModel: StoryAPI,
      dbModel: IndexedDBHelper,
    });
  }

  async render() {
    // ✅ PERBAIKAN: Menambahkan elemen div untuk toast notifikasi
    return `
      <div class="container" id="detail-content">
        <p>Loading story...</p>
      </div>
      <div id="toast" class="toast"></div>
    `;
  }

  async afterRender() {
    const url = UrlParser.parseActivePathname();
    const storyId = url.id;

    if (!storyId) {
      // Menggunakan showFeedback yang baru untuk menampilkan error sebagai toast
      this.showFeedback('Story ID not found in URL.', true);
      return;
    }
    
    await this._presenter.displayStoryDetail(storyId);
  }

  renderStoryDetail(story) {
    const detailContent = document.querySelector('#detail-content');
    
    if (!story) {
      detailContent.innerHTML = '<h2>Story Not Found</h2><p>The story you are looking for does not exist or could not be loaded.</p>';
      return;
    }
    
    detailContent.innerHTML = `
      <article class="detail-story">
        <img src="${story.photoUrl}" alt="Story from ${story.name}">
        <div class="detail-story__info">
          <h2>${story.name}</h2>
          <p class="detail-story__date">${new Date(story.createdAt).toLocaleString()}</p>
          <p>${story.description}</p>
          <div class="detail-story__actions">
            <button id="saveButton" class="btn">Save</button>
            <a href="#/" class="btn btn-secondary">Back to Home</a>
          </div>
        </div>
      </article>
    `;

    document.querySelector('#saveButton').addEventListener('click', async (event) => {
      event.stopPropagation();
      await this._presenter.saveStory(story);
    });
  }

  // ✅ PERBAIKAN: Mengganti logika untuk menampilkan notifikasi toast
  showFeedback(message, isError = false) {
    const toast = document.querySelector('#toast');
    if (!toast) return;

    toast.textContent = message;
    toast.className = 'toast show ' + (isError ? 'error' : 'success');

    // Sembunyikan toast secara otomatis setelah 3 detik
    setTimeout(() => {
      toast.className = toast.className.replace('show', '');
    }, 3000);
  }
}

export default new DetailPage();