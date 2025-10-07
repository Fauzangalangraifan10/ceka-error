// src/scripts/presenter/add-story-presenter.js
import IndexedDBHelper from '../data/indexeddb-helper.js';

class AddStoryPresenter {
  constructor({ view, model }) {
    this._view = view;
    this._model = model;
  }

  async handleFormSubmit(form) {
    if (!this._validateForm(form)) return;

    this._view.toggleSubmitButton(true);
    this._view.showFeedback('Uploading...', false);

    const formData = this._prepareFormData(form);

    // ===============================================================
    //                PENAMBAHAN LOGIKA OFFLINE FIRST
    // ===============================================================
    const storyData = {
      description: formData.get('description'),
      photo: formData.get('photo'),
      lat: formData.get('lat'),
      lon: formData.get('lon'),
      createdAt: new Date().toISOString(),
    };

    try {
      // Simpan ke IndexedDB (outbox)
      await IndexedDBHelper.put(storyData);
      console.log('Story saved locally to IndexedDB (outbox).');
      this._view.showFeedback('Story saved locally. Will sync when online.', false);
    } catch (err) {
      console.error('Failed to save story to IndexedDB:', err);
    }

    // ===============================================================
    //                COBA KIRIM LANGSUNG KE SERVER
    // ===============================================================
    try {
      const response = await this._model.addNewStory(formData);

      if (response.error) {
        throw new Error(response.message);
      }

      this._view.showFeedback('Story added successfully! Redirecting...', false);

      // Jika sukses, hapus dari IndexedDB (karena sudah terkirim)
      try {
        await IndexedDBHelper.delete(storyData.createdAt);
        console.log('Story removed from IndexedDB after successful upload.');
      } catch (delErr) {
        console.warn('Failed to remove story from IndexedDB:', delErr);
      }

      // Tunggu 1.5 detik sebelum redirect agar pengguna melihat pesan
      setTimeout(() => {
        window.location.hash = '#/';
      }, 1500);
    } catch (error) {
      console.log('Failed to submit directly, will sync later.');
      this._view.showFeedback(
        'Failed to upload. Saved locally and will sync when online.',
        true
      );
      // Tombol tetap nonaktif sampai jaringan pulih
      this._view.toggleSubmitButton(false);
    }
  }

  _prepareFormData(form) {
    const formData = new FormData();
    formData.append('description', form.elements.description.value);

    const photo = this._view.getCapturedPhoto() || form.elements.photo.files[0];
    formData.append('photo', photo);

    if (form.elements.lat.value && form.elements.lon.value) {
      formData.append('lat', form.elements.lat.value);
      formData.append('lon', form.elements.lon.value);
    }

    return formData;
  }

  _validateForm(form) {
    let isValid = true;
    const description = form.elements.description;
    const photoInput = form.elements.photo;
    const capturedPhoto = this._view.getCapturedPhoto();
    const descError = document.querySelector('#description-error');
    const photoError = document.querySelector('#photo-error');

    descError.textContent = '';
    photoError.textContent = '';

    if (description.value.trim() === '') {
      descError.textContent = 'Description is required.';
      isValid = false;
    }

    if (photoInput.files.length === 0 && !capturedPhoto) {
      photoError.textContent = 'Photo is required.';
      isValid = false;
    } else {
      const photo = capturedPhoto || photoInput.files[0];
      if (photo.size > 1000000) {
        photoError.textContent = 'Photo size must be less than 1MB.';
        isValid = false;
      }
    }

    return isValid;
  }
}

export default AddStoryPresenter;
