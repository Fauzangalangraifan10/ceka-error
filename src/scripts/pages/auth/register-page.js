import RegisterPresenter from '../../presenter/register-presenter.js';
import StoryAPI from '../../data/story-api.js';

class RegisterPage {
  constructor() {
    this._presenter = new RegisterPresenter({
      view: this,
      model: StoryAPI,
    });
  }

  async render() {
    return `
      <div class="auth-layout">
        <form id="registerForm" novalidate>
          <h2 class="form-title">Register</h2>
          <div class="form-group">
            <label for="name">Name:</label>
            <input type="text" id="name" name="name" required>
          </div>
          <div class="form-group">
            <label for="email">Email:</label>
            <input type="email" id="email" name="email" required>
          </div>
          <div class="form-group">
            <label for="password">Password (min 8 characters):</label>
            <input type="password" id="password" name="password" required minlength="8">
          </div>
          <button type="submit" id="submit-button">Register</button>
          <p id="feedback-message"></p>
        </form>
      </div>
    `;
  }

  async afterRender() {
    const form = document.querySelector('#registerForm');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      this._presenter.handleFormSubmit(form);
    });
  }

  showFeedback(message, isError) {
    const feedbackMessage = document.querySelector('#feedback-message');
    feedbackMessage.textContent = message;
    feedbackMessage.style.color = isError ? (
      'var(--danger)'
    ) : (
      'var(--success)'
    );
  }

  toggleSubmitButton(disabled) {
    document.querySelector('#submit-button').disabled = disabled;
  }
}

export default new RegisterPage();