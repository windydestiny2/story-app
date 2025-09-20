/**
 * Entry point untuk aplikasi Cerita Kuliner dengan fitur Push Notifications
 * Mengimpor dan menginisialisasi semua komponen aplikasi
 */
import '../styles/styles-updated.css';
import App from './pages/app-updated.js';
import { hashChangeHandler } from './routes/url-parser.js';

/**
 * Inisialisasi aplikasi saat DOM siap
 */
document.addEventListener('DOMContentLoaded', () => {
  // Inisialisasi komponen aplikasi
  const navigationDrawer = document.getElementById('navigation-drawer');
  const drawerButton = document.getElementById('drawer-button');
  const content = document.getElementById('main-content');

  // Pastikan semua elemen DOM tersedia
  if (!navigationDrawer || !drawerButton || !content) {
    console.error('Required DOM elements not found');
    return;
  }

  // Inisialisasi aplikasi
  const app = new App({
    navigationDrawer,
    drawerButton,
    content,
  });

  // Render halaman awal
  app.renderPage();

  // Setup hash change listener untuk SPA navigation
  window.addEventListener('hashchange', () => {
    hashChangeHandler(app);
  });

  console.log('Cerita Kuliner app with Push Notifications initialized successfully!');
});
