/**
 * Halaman pengaturan notifikasi
 * Memungkinkan pengguna untuk mengelola pengaturan push notification
 */
import NotificationManager from '../../utils/notification-manager-updated.js';

export default class NotificationSettingsPage {
  /**
   * Konstruktor kelas NotificationSettingsPage
   */
  constructor() {
    this.notificationManager = new NotificationManager();
  }

  /**
   * Merender halaman pengaturan notifikasi
   * @returns {Promise<string>} HTML halaman
   */
  async render() {
    return `
      <section class="container notification-settings-container">
        <div class="settings-header">
          <h1>Pengaturan Notifikasi</h1>
          <p>Kelola pengaturan push notification untuk aplikasi Cerita Kuliner</p>
        </div>

        <div class="settings-content">
          <div class="notification-status-card">
            <div class="status-header">
              <h3>Status Notifikasi</h3>
              <div id="status-indicator" class="status-indicator"></div>
            </div>
            <div id="status-details" class="status-details"></div>
          </div>

          <div class="notification-controls">
            <button id="subscribe-btn" class="btn btn-primary" style="display: none;">
              Aktifkan Notifikasi
            </button>
            <button id="unsubscribe-btn" class="btn btn-secondary" style="display: none;">
              Nonaktifkan Notifikasi
            </button>
            <button id="test-btn" class="btn btn-outline" style="display: none;">
              Test Notifikasi
            </button>
          </div>

          <div class="notification-info">
            <h4>Informasi</h4>
            <ul>
              <li>Notifikasi akan muncul ketika Anda membuat story baru</li>
              <li>Pastikan browser Anda mendukung push notifications</li>
              <li>Izinkan notifikasi saat diminta untuk menerima pemberitahuan</li>
              <li>Notifikasi akan ditampilkan di pojok kanan bawah browser</li>
            </ul>
          </div>
        </div>
      </section>
    `;
  }

  /**
   * Menjalankan logika setelah render halaman
   */
  async afterRender() {
    await this.notificationManager.init();
    this.updateStatusDisplay();
    this.bindEvents();
  }

  /**
   * Memperbarui tampilan status notifikasi
   */
  updateStatusDisplay() {
    const status = this.notificationManager.getSubscriptionStatus();
    const statusIndicator = document.getElementById('status-indicator');
    const statusDetails = document.getElementById('status-details');
    const subscribeBtn = document.getElementById('subscribe-btn');
    const unsubscribeBtn = document.getElementById('unsubscribe-btn');
    const testBtn = document.getElementById('test-btn');

    // Update status indicator
    if (status.isSubscribed) {
      statusIndicator.className = 'status-indicator active';
      statusIndicator.setAttribute('aria-label', 'Notifikasi aktif');
    } else {
      statusIndicator.className = 'status-indicator inactive';
      statusIndicator.setAttribute('aria-label', 'Notifikasi tidak aktif');
    }

    // Update status details
    let detailsHtml = '<div class="status-item">';
    detailsHtml += `<strong>Dukungan Browser:</strong> ${status.isSupported ? 'Ya' : 'Tidak'}`;
    detailsHtml += '</div>';

    detailsHtml += '<div class="status-item">';
    detailsHtml += `<strong>Izin Notifikasi:</strong> ${status.permission}`;
    detailsHtml += '</div>';

    detailsHtml += '<div class="status-item">';
    detailsHtml += `<strong>Status Subscription:</strong> ${status.isSubscribed ? 'Aktif' : 'Tidak Aktif'}`;
    detailsHtml += '</div>';

    statusDetails.innerHTML = detailsHtml;

    // Update button visibility
    if (status.isSupported && status.permission === 'granted') {
      if (status.isSubscribed) {
        subscribeBtn.style.display = 'none';
        unsubscribeBtn.style.display = 'inline-block';
        testBtn.style.display = 'inline-block';
      } else {
        subscribeBtn.style.display = 'inline-block';
        unsubscribeBtn.style.display = 'none';
        testBtn.style.display = 'inline-block';
      }
    } else {
      subscribeBtn.style.display = 'none';
      unsubscribeBtn.style.display = 'none';
      testBtn.style.display = 'none';
    }
  }

  /**
   * Mengikat event listener untuk tombol-tombol
   */
  bindEvents() {
    const subscribeBtn = document.getElementById('subscribe-btn');
    const unsubscribeBtn = document.getElementById('unsubscribe-btn');
    const testBtn = document.getElementById('test-btn');

    subscribeBtn.addEventListener('click', async () => {
      try {
        subscribeBtn.disabled = true;
        subscribeBtn.textContent = 'Mengaktifkan...';

        await this.notificationManager.subscribe();
        this.updateStatusDisplay();

        subscribeBtn.textContent = 'Aktifkan Notifikasi';
        subscribeBtn.disabled = false;
      } catch (error) {
        console.error('Subscription failed:', error);
        alert('Gagal mengaktifkan notifikasi: ' + error.message);
        subscribeBtn.textContent = 'Aktifkan Notifikasi';
        subscribeBtn.disabled = false;
      }
    });

    unsubscribeBtn.addEventListener('click', async () => {
      try {
        unsubscribeBtn.disabled = true;
        unsubscribeBtn.textContent = 'Menonaktifkan...';

        await this.notificationManager.unsubscribe();
        this.updateStatusDisplay();

        unsubscribeBtn.textContent = 'Nonaktifkan Notifikasi';
        unsubscribeBtn.disabled = false;
      } catch (error) {
        console.error('Unsubscription failed:', error);
        alert('Gagal menonaktifkan notifikasi: ' + error.message);
        unsubscribeBtn.textContent = 'Nonaktifkan Notifikasi';
        unsubscribeBtn.disabled = false;
      }
    });

    testBtn.addEventListener('click', async () => {
      try {
        testBtn.disabled = true;
        testBtn.textContent = 'Mengirim...';

        await this.notificationManager.showTestNotification();
        alert('Notifikasi test berhasil dikirim!');

        testBtn.textContent = 'Test Notifikasi';
        testBtn.disabled = false;
      } catch (error) {
        console.error('Test notification failed:', error);
        alert('Gagal mengirim notifikasi test: ' + error.message);
        testBtn.textContent = 'Test Notifikasi';
        testBtn.disabled = false;
      }
    });
  }
}
