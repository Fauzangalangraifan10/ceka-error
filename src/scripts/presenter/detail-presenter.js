// src/scripts/presenter/detail-presenter.js

class DetailPresenter {
    constructor({ view, storyModel, dbModel }) {
      this._view = view;
      this._storyModel = storyModel;
      this._dbModel = dbModel;
    }
  
    async displayStoryDetail(id) {
      try {
        // Coba ambil dari IndexedDB dulu
        let story = await this._dbModel.getSavedStory(id);
  
        if (!story) {
          // Jika tidak ada, ambil dari API
          const response = await this._storyModel.getStoryDetail(id);
          
          if (response && !response.error) {
            // PERBAIKAN: Langsung gunakan 'response' karena sudah berisi objek story
            story = response; 
          }
        }
        
        if (story) {
          this._view.renderStoryDetail(story);
        } else {
          this._view.showFeedback('Failed to load story details.');
        }
      } catch (error) {
        this._view.showFeedback(error.message);
      }
    }
  
    async saveStory(story) {
      try {
        await this._dbModel.saveStory(story);
        this._view.showFeedback('Story saved for offline viewing!');
      } catch (error) {
        this._view.showFeedback('Failed to save story.');
      }
    }
  }
  
  export default DetailPresenter;