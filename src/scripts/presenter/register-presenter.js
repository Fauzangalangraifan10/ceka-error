class RegisterPresenter {
  constructor({ view, model }) {
    this._view = view;
    this._model = model;
  }

  async handleFormSubmit(form) {
    const name = form.elements.name.value;
    const email = form.elements.email.value;
    const password = form.elements.password.value;

    if (!name || !email || !password || password.length < 8) {
      this._view.showFeedback('Please fill all fields correctly.', true);
      return;
    }

    this._view.toggleSubmitButton(true);
    this._view.showFeedback('Registering...', false);

    try {
      const response = await this._model.register({ name, email, password });
      if (response.error) {
        throw new Error(response.message);
      }
      
      // ===============================================================
      // PERUBAHAN DIMULAI DARI SINI
      // ===============================================================

      // 1. Tampilkan pesan sukses dan reset form
      this._view.showFeedback('Registration successful! Redirecting to login...', false);
      form.reset();

      // 2. Tunggu 2 detik agar user sempat membaca pesan
      setTimeout(() => {
        // 3. Arahkan ke halaman login
        window.location.hash = '#/login';
      }, 2000); // 2000 milidetik = 2 detik

    } catch (error) {
      this._view.showFeedback(`Error: ${error.message}`, true);
      // Hanya aktifkan tombol lagi jika terjadi error
      this._view.toggleSubmitButton(false);
    }
    // Tombol akan tetap nonaktif saat redirect
  }
}

export default RegisterPresenter;