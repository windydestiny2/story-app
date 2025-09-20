/**
 * View untuk halaman beranda
 * Bertanggung jawab atas rendering konten halaman beranda
 */
import NotificationDisplay from '../../utils/notification-display.js';

export default class HomeView {
  /**
   * Merender template HTML untuk halaman beranda
   * @param {Object} data - Data untuk halaman beranda
   * @returns {string} String HTML halaman beranda
   */
  render(data) {
    return `
      <section class="container home-container">
        <div class="hero-section">
          <h1>${data.title}</h1>
          <p class="hero-description">
            ${data.description}
          </p>
        </div>

        <!-- Notification Section -->
        ${NotificationDisplay.renderNotifications(data.recentNotifications)}

        <div class="features-section">
          <h2>Fitur Utama</h2>
          <div class="features-grid">
            ${data.features.map(feature => `
              <div class="feature-card">
                <h3>${feature.icon} ${feature.title}</h3>
                <p>${feature.description}</p>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="cta-section">
          <h2>Mulai Sekarang!</h2>
          <p>Jika Anda belum memiliki akun, daftar sekarang untuk mulai membagikan cerita kuliner Anda.</p>
          <div class="cta-buttons">
            <a href="#/register" class="btn btn-primary">Daftar Sekarang</a>
            <a href="#/login" class="btn btn-secondary">Masuk</a>
          </div>
        </div>
      </section>
    `;
  }
}
