/**
 * Kelas untuk menangani halaman beranda aplikasi
 * Menampilkan sambutan dan informasi utama tentang aplikasi cerita kuliner
 */
import HomeModel from './home-model-updated.js';
import HomeView from './home-view-updated.js';

export default class HomePage {
  /**
   * Konstruktor kelas HomePage
   */
  constructor() {
    this.model = new HomeModel();
    this.view = new HomeView();
  }

  /**
   * Merender template HTML untuk halaman beranda
   * @returns {Promise<string>} String HTML untuk halaman beranda
   */
  async render() {
    const data = this.model.getHomeData();
    return this.view.render(data);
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
