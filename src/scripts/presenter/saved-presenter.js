// src/scripts/presenter/saved-presenter.js

class SavedPresenter {
    constructor({ view, dbModel }) {
      this._view = view;
      this._dbModel = dbModel;
    }
  
    async displaySavedStories() {
      try {
        const stories = await this._dbModel.getSavedStories();
        this._view.displayStories(stories);
      } catch (error) {
        console.error('Failed to display saved stories:', error);
        this._view.displayStories([]); 
      }
    }
  
    // ✅ PERUBAHAN: Tambahkan metode baru untuk menghapus story
    async deleteStory(id) {
      try {
        await this._dbModel.deleteSavedStory(id);
        // Setelah berhasil menghapus, muat ulang daftar cerita yang tersisa
        await this.displaySavedStories(); 
      } catch (error) {
        console.error('Failed to delete story:', error);
        // (Opsional) Anda bisa menampilkan notifikasi error di sini
      }
    }
  }
  
  export default SavedPresenter;