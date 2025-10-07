import LoginPresenter from '../../presenter/login-presenter.js';
import StoryAPI from '../../data/story-api.js';

class LoginPage {
  constructor() {
    this._presenter = new LoginPresenter({
      view: this,
      model: StoryAPI,
    });
  }

  async render() {
    return `
      <div class="auth-layout">
        <form id="loginForm" novalidate>
          <h2 class="form-title">Login</h2>
          <div class="form-group">
            <label for="email">Email:</label>
            <input type="email" id="email" name="email" required>
          </div>
          <div class="form-group">
            <label for="password">Password:</label>
            <input type="password" id="password" name="password" required>
          </div>
          <button type="submit" id="submit-button">Login</button>
          <p id="feedback-message"></p>
        </form>
      </div>
    `;
  }

  async afterRender() {
    const form = document.querySelector('#loginForm');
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

export default new LoginPage();