import AddStoryPresenter from '../../presenter/add-story-presenter.js';
import StoryAPI from '../../data/story-api.js';

class AddStoryPage {
  constructor() {
    this._presenter = new AddStoryPresenter({
      view: this,
      model: StoryAPI,
    });
    this._stream = null;
    this._capturedPhoto = null;
  }

  async render() {
    // Perubahan signifikan di sini untuk menyesuaikan dengan CSS baru
    return `
      <div class="container">
        <form id="addStoryForm" class="add-story-form" novalidate>
          <h2>Add New Story</h2>

          <div class="form-group">
            <label for="description">Description:</label>
            <textarea id="description" name="description" required rows="4"></textarea>
            <div class="error-message" id="description-error"></div>
          </div>

          <div class="form-group">
            <label>Photo (Max 1MB):</label>
            <div class="photo-input-group">
              <input type="file" id="photo" name="photo" accept="image/*" required>
              <span class="divider">Or</span>
              <button type="button" id="openCameraButton" class="btn btn-secondary">Open Camera</button>
            </div>
            <div class="error-message" id="photo-error"></div>
          </div>
          
          <div id="cameraContainer" style="display: none;">
            <video id="cameraPreview" autoplay playsinline></video>
            <canvas id="photoCanvas" style="display: none;"></canvas>
            <div id="cameraActions">
              <button type="button" id="takePhotoButton" class="btn">Take Photo</button>
              <button type="button" id="closeCameraButton" class="btn btn-secondary">Close</button>
            </div>
          </div>
          <img id="photoPreview" src="#" alt="Photo preview" style="display: none;" />

          <div class="form-group">
            <p class="form-instruction">Choose location by clicking on the map:</p>
            <div id="map-picker"></div>
            <input type="hidden" id="lat" name="lat">
            <input type="hidden" id="lon" name="lon">
          </div>

          <button type="submit" id="submit-button">Submit Story</button>
          <p id="feedback-message"></p>
        </form>
      </div>
    `;
  }

  async afterRender() {
    this._initializeMapPicker();

    const form = document.querySelector('#addStoryForm');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      this._presenter.handleFormSubmit(form);
    });

    document.querySelector('#openCameraButton').addEventListener('click', () => this._initCamera());
    document.querySelector('#takePhotoButton').addEventListener('click', () => this._takePicture());
    document.querySelector('#closeCameraButton').addEventListener('click', () => this._closeCamera());

    document.querySelector('#photo').addEventListener('change', (event) => {
      if (event.target.files && event.target.files[0]) {
        const reader = new FileReader();
        reader.onload = (e) => {
          document.querySelector('#photoPreview').src = e.target.result;
          document.querySelector('#photoPreview').style.display = 'block';
          this._capturedPhoto = null;
        };
        reader.readAsDataURL(event.target.files[0]);
      }
    });
  }

  async _initCamera() {
    try {
      this._stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      const videoElement = document.querySelector('#cameraPreview');
      videoElement.srcObject = this._stream;
      document.querySelector('#cameraContainer').style.display = 'block';
    } catch (err) {
      console.error("Error accessing camera: ", err);
      this.showFeedback('Could not access the camera. Please check permissions.', true);
    }
  }

  _takePicture() {
    const canvas = document.querySelector('#photoCanvas');
    const video = document.querySelector('#cameraPreview');
    const context = canvas.getContext('2d');
    const photoPreview = document.querySelector('#photoPreview');

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    photoPreview.src = canvas.toDataURL('image/jpeg');
    photoPreview.style.display = 'block';
    
    canvas.toBlob((blob) => {
      this._capturedPhoto = new File([blob], "camera-shot.jpg", { type: "image/jpeg" });
    }, 'image/jpeg');

    document.querySelector('#photo').value = '';
    this._closeCamera();
  }

  _closeCamera() {
    if (this._stream) {
      this._stream.getTracks().forEach(track => track.stop());
    }
    document.querySelector('#cameraContainer').style.display = 'none';
    this._stream = null;
  }

  getCapturedPhoto() {
    return this._capturedPhoto;
  }

  _initializeMapPicker() {
    const latInput = document.querySelector('#lat');
    const lonInput = document.querySelector('#lon');
    const map = L.map('map-picker').setView([-2.5489, 118.0149], 5);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    setTimeout(() => {
      map.invalidateSize();
    }, 0);

    let marker;
    map.on('click', (e) => {
      const { lat, lng } = e.latlng;
      latInput.value = lat.toFixed(6);
      lonInput.value = lng.toFixed(6);

      if (marker) {
        marker.setLatLng([lat, lng]);
      } else {
        marker = L.marker([lat, lng]).addTo(map);
      }
      marker.bindPopup(`Location set at: ${lat.toFixed(4)}, ${lng.toFixed(4)}`).openPopup();
    });
  }

  showFeedback(message, isError) {
    const feedbackMessage = document.querySelector('#feedback-message');
    feedbackMessage.textContent = message;
    feedbackMessage.style.color = isError ? 'var(--danger)' : 'var(--success)';
  }

  toggleSubmitButton(disabled) {
    document.querySelector('#submit-button').disabled = disabled;
  }
}

export default new AddStoryPage();