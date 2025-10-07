import HomePresenter from '../../presenter/home-presenter.js';
import StoryAPI from '../../data/story-api.js';

class HomePage {
  constructor() {
    this._presenter = new HomePresenter({
      view: this,
      model: StoryAPI,
    });
    this._map = null;
  }

  async render() {
    return `
      <div class="container">
        <h2>Explore Stories</h2>
        <div id="map"></div>
        <div id="story-list" class="story-list"></div>
      </div>
    `;
  }

  async afterRender() {
    await this._presenter.displayInitialStories();
  }

  displayStories(stories) {
    const storyListContainer = document.querySelector('#story-list');
    storyListContainer.innerHTML = '';

    stories.forEach((story) => {
      const truncatedDescription = story.description.length > 100
        ? `${story.description.substring(0, 100)}...`
        : story.description;

      storyListContainer.innerHTML += `
        <article class="story-item" tabindex="0">
          <img src="${story.photoUrl}" alt="Story from ${story.name}">
          <div class="story-item__content">
            <h3>${story.name}</h3>
            <p>${truncatedDescription}</p>
            <small>${new Date(story.createdAt).toLocaleString()}</small>
            
            <a href="#/detail/${story.id}" class="btn btn-read-more">Read More</a>
          </div>
        </article>
      `;
    });
  }

  initializeMap(stories) {
    if (this._map) {
      this._map.remove();
    }
    this._map = L.map('map').setView([-2.5489, 118.0149], 5);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(this._map);

    stories.forEach((story, index) => {
      if (story.lat && story.lon) {
        const marker = L.marker([story.lat, story.lon]).addTo(this._map);
        marker.bindPopup(
          `<b>${story.name}</b><br>${story.description.slice(0, 50)}...`
        );
        const storyItemElement = document.querySelectorAll('.story-item')[index];
        if (storyItemElement) {
          storyItemElement.addEventListener('mouseenter', () => marker.openPopup());
          storyItemElement.addEventListener('mouseleave', () => marker.closePopup());
        }
      }
    });
  }
}

export default new HomePage();