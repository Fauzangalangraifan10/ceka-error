// src/scripts/view/pages/saved-page.js

import SavedPresenter from '../../presenter/saved-presenter.js';
import IndexedDBHelper from '../../data/indexeddb-helper.js';

class SavedPage {
  constructor() {
    this._presenter = new SavedPresenter({
      view: this,
      dbModel: IndexedDBHelper,
    });
  }

  async render() {
    return `
      <div class="container">
        <h2>Saved Stories</h2>
        <div id="saved-story-list" class="story-list">
          <p>Loading saved stories...</p>
        </div>
      </div>
    `;
  }

  async afterRender() {
    await this._presenter.displaySavedStories();
  }

  displayStories(stories) {
    const storyListContainer = document.querySelector('#saved-story-list');
    
    if (!stories || stories.length === 0) {
      storyListContainer.innerHTML = '<p>No saved stories yet.</p>';
      return;
    }

    const storyItems = stories.map(story => `
      <article class="story-item" tabindex="0">
        <a href="#/detail/${story.id}" class="story-item-link">
          <img src="${story.photoUrl}" alt="Story from ${story.name}">
          <div class="story-item__content">
            <h3>${story.name}</h3>
            <p>${story.description}</p>
            <small>${new Date(story.createdAt).toLocaleString()}</small>
          </div>
        </a>
        
        <div class="story-item__actions">
          <button class="btn btn-danger delete-button" data-id="${story.id}">Delete</button>
        </div>
      </article>
    `).join('');

    storyListContainer.innerHTML = storyItems;

    // ✅ PERUBAHAN 2: Tambahkan event listener untuk semua tombol delete
    storyListContainer.querySelectorAll('.delete-button').forEach(button => {
      button.addEventListener('click', async (event) => {
        event.stopPropagation(); // Mencegah navigasi dari link di atasnya
        const storyId = event.target.dataset.id;
        
        // Konfirmasi sebelum menghapus
        if (confirm('Are you sure you want to delete this story?')) {
          await this._presenter.deleteStory(storyId);
        }
      });
    });
  }
}

export default new SavedPage();