/**
 * Model untuk halaman beranda
 * Bertanggung jawab atas pengelolaan data halaman beranda (jika ada)
 */
import NotificationDisplay from '../../utils/notification-display.js';

export default class HomeModel {
  /**
   * Konstruktor kelas HomeModel
   */
  constructor() {
    // Data untuk halaman beranda jika diperlukan
  }

  /**
   * Mendapatkan data untuk halaman beranda
   * @returns {Object} Data halaman beranda
   */
  getHomeData() {
    return {
      title: 'Selamat Datang di Cerita Kuliner',
      description: 'Bagikan pengalaman kuliner Anda dengan komunitas! Temukan cerita menarik tentang makanan dan tempat makan di seluruh Indonesia.',
      features: [
        { icon: '📖', title: 'Bagikan Cerita', description: 'Tambahkan cerita kuliner Anda dengan foto dan lokasi untuk dibagikan dengan orang lain.' },
        { icon: '🗺️', title: 'Jelajahi Lokasi', description: 'Lihat cerita kuliner di peta interaktif dan temukan tempat makan menarik di sekitar Anda.' },
        { icon: '👥', title: 'Komunitas', description: 'Bergabung dengan komunitas pecinta kuliner dan dapatkan inspirasi dari cerita orang lain.' }
      ],
      recentNotifications: NotificationDisplay.getRecentNotifications()
    };
  }
}
