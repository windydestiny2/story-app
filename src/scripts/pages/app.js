/**
 * Kelas utama aplikasi yang mengelola navigasi dan rendering halaman
 */
import routes from '../routes/routes';
import { getActiveRoute } from '../routes/url-parser';
import NotificationManager from '../utils/notification-manager';

export default class App {
  #content = null;
  #drawerButton = null;
  #navigationDrawer = null;
  #notificationManager = null;

  /**
   * Konstruktor kelas App
   * @param {Object} param0 - Objek konfigurasi dengan elemen DOM
   * @param {HTMLElement} param0.navigationDrawer - Elemen drawer navigasi
   * @param {HTMLElement} param0.drawerButton - Tombol untuk membuka drawer
   * @param {HTMLElement} param0.content - Kontainer konten utama
   */
  constructor({ navigationDrawer, drawerButton, content }) {
    this.#content = content;
    this.#drawerButton = drawerButton;
    this.#navigationDrawer = navigationDrawer;

    this._setupDrawer();
    this._updateNavigation();
    this._initNotificationManager();
  }

  /**
   * Inisialisasi notification manager
   */
  async _initNotificationManager() {
    this.#notificationManager = new NotificationManager();
    await this.#notificationManager.init();
    console.log('Notification manager initialized');
  }

  /**
   * Mengatur event listener untuk drawer navigasi
   * Menangani buka/tutup drawer saat tombol diklik atau klik di luar drawer
   */
  _setupDrawer() {
    this.#drawerButton.addEventListener('click', () => {
      this.#navigationDrawer.classList.toggle('open');
    });

    document.body.addEventListener('click', (event) => {
      if (!this.#navigationDrawer.contains(event.target) && !this.#drawerButton.contains(event.target)) {
        this.#navigationDrawer.classList.remove('open');
      }

      this.#navigationDrawer.querySelectorAll('a').forEach((link) => {
        if (link.contains(event.target)) {
          this.#navigationDrawer.classList.remove('open');
        }
      })
    });
  }

  /**
   * Memperbarui navigasi berdasarkan status login pengguna
   * Menyembunyikan link login dan register jika pengguna sudah login
   */
  _updateNavigation() {
    const token = localStorage.getItem('token');
    const navLogin = document.getElementById('nav-login');
    const navRegister = document.getElementById('nav-register');

    if (token) {
      // Sembunyikan link login dan register jika sudah login
      if (navLogin) navLogin.style.display = 'none';
      if (navRegister) navRegister.style.display = 'none';
    } else {
      // Tampilkan link login dan register jika belum login
      if (navLogin) navLogin.style.display = 'block';
      if (navRegister) navRegister.style.display = 'block';
    }
  }

  /**
   * Merender halaman aktif berdasarkan route saat ini
   * Menggunakan View Transition API untuk transisi halaman yang mulus
   */
  async renderPage() {
    const url = getActiveRoute();
    console.log('Current route:', url);
    const route = routes[url];
    if (!route) {
      console.warn(`No route found for ${url}, falling back to HomePage`);
      const fallbackPage = routes['/']();
      this.#content.innerHTML = await fallbackPage.render();
      await fallbackPage.afterRender();
      return;
    }

    const page = route();
    const html = await page.render();
    console.log('Page HTML:', html);

    if (!document.startViewTransition) {
      this.#content.innerHTML = html;
      await page.afterRender();
      this._updateNavigation();
      return;
    }

    // Update DOM with view transition
    const transition = document.startViewTransition(async () => {
      this.#content.innerHTML = html;
      await page.afterRender();
      this._updateNavigation();
    });

    // Logika pasca-transisi jika diperlukan
    transition.finished.then(() => {
      console.log('View transition telah selesai.');
    });
  }

  /**
   * Memperbarui navigasi berdasarkan status login pengguna
   * Menyembunyikan link login dan register jika pengguna sudah login
   * Menampilkan link logout jika pengguna sudah login
   */
  _updateNavigation() {
    const token = localStorage.getItem('token');
    const navLogin = document.getElementById('nav-login');
    const navRegister = document.getElementById('nav-register');
    const navLogout = document.getElementById('nav-logout');

    if (token) {
      // Sembunyikan link login dan register jika sudah login
      if (navLogin) navLogin.style.display = 'none';
      if (navRegister) navRegister.style.display = 'none';
      // Tampilkan link logout jika sudah login
      if (navLogout) navLogout.style.display = 'block';
    } else {
      // Tampilkan link login dan register jika belum login
      if (navLogin) navLogin.style.display = 'block';
      if (navRegister) navRegister.style.display = 'block';
      // Sembunyikan link logout jika belum login
      if (navLogout) navLogout.style.display = 'none';
    }
  }

  /**
   * Mendapatkan notification manager instance
   */
  getNotificationManager() {
    return this.#notificationManager;
  }
}
