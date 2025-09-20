import { registerUser } from '../../data/api.js';

export default class RegisterPage {
  async render() {
    return `
      <section class="container">
        <h1>Register</h1>
        <form id="register-form" class="auth-form">
          <div class="form-group">
            <label for="name">Name:</label>
            <input type="text" id="name" name="name" required aria-describedby="name-error">
            <span id="name-error" class="error-message" role="alert"></span>
          </div>
          <div class="form-group">
            <label for="email">Email:</label>
            <input type="email" id="email" name="email" required aria-describedby="email-error">
            <span id="email-error" class="error-message" role="alert"></span>
          </div>
          <div class="form-group">
            <label for="password">Password:</label>
            <input type="password" id="password" name="password" required minlength="8" aria-describedby="password-error">
            <span id="password-error" class="error-message" role="alert"></span>
          </div>
          <button type="submit" class="btn btn-primary">Register</button>
          <p>Already have an account? <a href="#/login">Login here</a></p>
        </form>
        <div id="message" class="message" role="alert"></div>
      </section>
    `;
  }

  async afterRender() {
    const form = document.getElementById('register-form');
    const messageDiv = document.getElementById('message');

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      const name = formData.get('name');
      const email = formData.get('email');
      const password = formData.get('password');


      messageDiv.textContent = '';
      document.querySelectorAll('.error-message').forEach(el => el.textContent = '');


      let isValid = true;
      if (!name) {
        document.getElementById('name-error').textContent = 'Name is required';
        isValid = false;
      }
      if (!email) {
        document.getElementById('email-error').textContent = 'Email is required';
        isValid = false;
      }
      if (!password || password.length < 8) {
        document.getElementById('password-error').textContent = 'Password must be at least 8 characters';
        isValid = false;
      }

      if (!isValid) return;

      try {
        const result = await registerUser({ name, email, password });
        if (result.error) {
          messageDiv.textContent = result.message || 'Registration failed';
          messageDiv.classList.add('error');
          messageDiv.classList.remove('success');
        } else {
          messageDiv.textContent = 'Registration successful! You can now login.';
          messageDiv.classList.add('success');
          messageDiv.classList.remove('error');
          setTimeout(() => {
            window.location.hash = '#/login';
          }, 2000);
        }
      } catch (error) {
        messageDiv.textContent = 'An error occurred. Please try again.';
      }
    });
  }
}
