/**
 * Presenter untuk halaman beranda
 * Menghubungkan Model dan View untuk halaman beranda
 */
import HomeModel from './home-model.js';
import HomeView from './home-view.js';

export default class HomePresenter {
  /**
   * Konstruktor kelas HomePresenter
   */
  constructor() {
    this.model = new HomeModel();
    this.view = new HomeView();
  }

  /**
   * Merender halaman beranda
   * @returns {Promise<string>} HTML halaman beranda
   */
  async render() {
    const data = this.model.getHomeData();
    return this.view.render(data);
  }

  /**
   * Menjalankan logika setelah render halaman
   */
  async afterRender() {
    console.log('Halaman beranda telah dirender');
  }
}
