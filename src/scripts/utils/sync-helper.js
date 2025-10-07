import IndexedDBHelper from '../data/indexeddb-helper.js';
import StoryAPI from '../data/story-api.js';

const SyncHelper = {
  async sync() {
    console.log('Attempting to sync stories from outbox...');
    
    // FIX 1: Ubah getAll() menjadi getAllFromOutbox()
    const stories = await IndexedDBHelper.getAllFromOutbox();

    if (stories.length === 0) {
      console.log('Outbox is empty. Nothing to sync.');
      return;
    }

    console.log(`Found ${stories.length} stories to sync.`);
    
    stories.forEach(async (story) => {
      // Buat kembali FormData dari data yang disimpan
      const formData = new FormData();
      formData.append('description', story.description);
      formData.append('photo', story.photo);
      if (story.lat) formData.append('lat', story.lat);
      if (story.lon) formData.append('lon', story.lon);

      try {
        const response = await StoryAPI.addNewStory(formData);
        if (!response.error) {
          // FIX 2: Ubah delete() menjadi deleteFromOutbox()
          // Hapus dari IndexedDB jika berhasil dikirim ke server
          console.log('Story synced successfully, deleting from outbox:', story.id);
          IndexedDBHelper.deleteFromOutbox(story.id);
        } else {
          console.error('Failed to sync story (API error):', response.message);
        }
      } catch (error) {
        console.error('Failed to sync story (Network error):', error);
      }
    });
  },
};

export default SyncHelper;