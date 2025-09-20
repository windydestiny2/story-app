/**
 * Kelas untuk menangani halaman login pengguna
 * Mengelola rendering form login dan logika autentikasi
 */
import { loginUser } from '../../data/api.js';

/**
 * Kelas LoginPage yang bertanggung jawab untuk halaman login
 */
export default class LoginPage {
  /**
   * Merender template HTML untuk halaman login
   * @returns {Promise<string>} String HTML untuk form login
   */
  async render() {
    return `
      <section class="container">
        <h1>Login</h1>
        <form id="login-form" class="auth-form">
          <div class="form-group">
            <label for="email">Email:</label>
            <input type="email" id="email" name="email" required aria-describedby="email-error">
            <span id="email-error" class="error-message" role="alert"></span>
          </div>
          <div class="form-group">
            <label for="password">Password:</label>
            <input type="password" id="password" name="password" required aria-describedby="password-error">
            <span id="password-error" class="error-message" role="alert"></span>
          </div>
          <button type="submit" class="btn btn-primary">Login</button>
          <p>Don't have an account? <a href="#/register">Register here</a></p>
        </form>
        <div id="message" class="message" role="alert"></div>
      </section>
    `;
  }

  /**
   * Menjalankan logika setelah elemen dirender
   * Menambahkan event listener untuk form submission dan validasi
   */
  async afterRender() {
    const form = document.getElementById('login-form');
    const messageDiv = document.getElementById('message');

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      const email = formData.get('email');
      const password = formData.get('password');

      // Bersihkan pesan sebelumnya
      messageDiv.textContent = '';
      document.querySelectorAll('.error-message').forEach(el => el.textContent = '');

      // Validasi dasar untuk memastikan input tidak kosong
      let isValid = true;
      if (!email) {
        document.getElementById('email-error').textContent = 'Email is required';
        isValid = false;
      }
      if (!password) {
        document.getElementById('password-error').textContent = 'Password is required';
        isValid = false;
      }

      if (!isValid) return;

      try {
        // Panggil API untuk login pengguna
        const result = await loginUser({ email, password });
        if (result.error) {
          messageDiv.textContent = result.message || 'Login failed';
          messageDiv.classList.add('error');
          messageDiv.classList.remove('success');
        } else {
          // Simpan token dan data pengguna di localStorage setelah login berhasil
          localStorage.setItem('token', result.loginResult.token);
          localStorage.setItem('user', JSON.stringify(result.loginResult));
          messageDiv.textContent = 'Login successful! Redirecting...';
          messageDiv.classList.add('success');
          messageDiv.classList.remove('error');
          // Redirect ke halaman daftar cerita setelah 1 detik
          setTimeout(() => {
            window.location.hash = '#/story-list';
          }, 1000);
        }
      } catch (error) {
        messageDiv.textContent = 'An error occurred. Please try again.';
      }
    });
  }
}

