/**
 * Kelas untuk menangani halaman beranda aplikasi
 * Menampilkan sambutan dan informasi utama tentang aplikasi cerita kuliner
 */
export default class HomePage {
  /**
   * Merender template HTML untuk halaman beranda
   * @returns {Promise<string>} String HTML untuk halaman beranda
   */
  async render() {
    return `
      <section class="container home-container">
        <div class="hero-section">
          <h1>Selamat Datang di Cerita Kuliner</h1>
          <p class="hero-description">
            Bagikan pengalaman kuliner Anda dengan komunitas! Temukan cerita menarik tentang makanan dan tempat makan di seluruh Indonesia.
          </p>
        </div>

        <div class="features-section">
          <h2>Fitur Utama</h2>
          <div class="features-grid">
            <div class="feature-card">
              <h3>📖 Bagikan Cerita</h3>
              <p>Tambahkan cerita kuliner Anda dengan foto dan lokasi untuk dibagikan dengan orang lain.</p>
            </div>
            <div class="feature-card">
              <h3>🗺️ Jelajahi Lokasi</h3>
              <p>Lihat cerita kuliner di peta interaktif dan temukan tempat makan menarik di sekitar Anda.</p>
            </div>
            <div class="feature-card">
              <h3>👥 Komunitas</h3>
              <p>Bergabung dengan komunitas pecinta kuliner dan dapatkan inspirasi dari cerita orang lain.</p>
            </div>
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

  /**
   * Menjalankan logika setelah elemen dirender
   * Menambahkan event listener jika diperlukan
   */
  async afterRender() {
    // Logika tambahan 
    console.log('Halaman beranda telah dirender');
  }
}
