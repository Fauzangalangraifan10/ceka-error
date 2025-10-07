// src/scripts/presenter/home-presenter.js
class HomePresenter {
    constructor({ view, model }) {
      this._view = view;
      this._model = model;
    }
  
    async displayInitialStories() {
      try {
        // 1. Ambil data dari Model
        const stories = await this._model.getAllWithLocation();
        
        // 2. Berikan data ke View untuk ditampilkan
        this._view.displayStories(stories);
        this._view.initializeMap(stories);
  
      } catch (error) {
        console.error(error);
        // Anda bisa menambahkan method di View untuk menampilkan pesan error
        // this._view.showErrorMessage(error.message);
      }
    }
  }
  
  export default HomePresenter;