/**
 * Kelas untuk menangani halaman penambahan cerita kuliner baru
 * Mengelola form input, validasi, dan integrasi dengan peta Leaflet
 */
import AddStoryPresenter from './add-story-presenter-updated.js';

export default class AddStoryPage {
  /**
   * Konstruktor kelas AddStoryPage
   */
  constructor() {
    this.presenter = new AddStoryPresenter();
  }

  /**
   * Merender template HTML untuk halaman penambahan cerita
   * @returns {Promise<string>} String HTML untuk form penambahan cerita
   */
  async render() {
    return this.presenter.render();
  }

  /**
   * Menjalankan logika setelah elemen dirender
   * Menginisialisasi peta, menambahkan event listener untuk form
   */
  async afterRender() {
    await this.presenter.afterRender();
  }
}
