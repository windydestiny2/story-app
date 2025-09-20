/**
 * Utility class untuk menampilkan notifikasi di halaman
 */
export default class NotificationDisplay {
  /**
   * Menyimpan notifikasi ke localStorage
   * @param {Object} notification - Objek notifikasi
   */
  static saveNotification(notification) {
    try {
      const notifications = this.getNotifications();
      const newNotification = {
        id: Date.now().toString(),
        title: notification.title || 'Notifikasi',
        body: notification.body || '',
        icon: notification.icon || '/favicon.png',
        timestamp: new Date().toISOString(),
        read: false,
        type: notification.type || 'info'
      };

      notifications.unshift(newNotification);

      // Simpan maksimal 10 notifikasi terbaru
      if (notifications.length > 10) {
        notifications.splice(10);
      }

      localStorage.setItem('app_notifications', JSON.stringify(notifications));
    } catch (error) {
      console.error('Error saving notification:', error);
    }
  }

  /**
   * Mengambil notifikasi dari localStorage
   * @returns {Array} Array notifikasi
   */
  static getNotifications() {
    try {
      const notifications = localStorage.getItem('app_notifications');
      return notifications ? JSON.parse(notifications) : [];
    } catch (error) {
      console.error('Error getting notifications:', error);
      return [];
    }
  }

  /**
   * Menandai notifikasi sebagai sudah dibaca
   * @param {string} notificationId - ID notifikasi
   */
  static markAsRead(notificationId) {
    try {
      const notifications = this.getNotifications();
      const notification = notifications.find(n => n.id === notificationId);
      if (notification) {
        notification.read = true;
        localStorage.setItem('app_notifications', JSON.stringify(notifications));
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  }

  /**
   * Menghapus notifikasi
   * @param {string} notificationId - ID notifikasi
   */
  static removeNotification(notificationId) {
    try {
      const notifications = this.getNotifications();
      const filteredNotifications = notifications.filter(n => n.id !== notificationId);
      localStorage.setItem('app_notifications', JSON.stringify(filteredNotifications));
    } catch (error) {
      console.error('Error removing notification:', error);
    }
  }

  /**
   * Menghapus semua notifikasi
   */
  static clearAllNotifications() {
    try {
      localStorage.removeItem('app_notifications');
    } catch (error) {
      console.error('Error clearing notifications:', error);
    }
  }

  /**
   * Mendapatkan notifikasi yang belum dibaca
   * @returns {Array} Array notifikasi yang belum dibaca
   */
  static getUnreadNotifications() {
    return this.getNotifications().filter(n => !n.read);
  }

  /**
   * Mendapatkan 3 notifikasi terbaru
   * @returns {Array} Array 3 notifikasi terbaru
   */
  static getRecentNotifications() {
    return this.getNotifications().slice(0, 3);
  }

  /**
   * Merender HTML untuk menampilkan notifikasi
   * @param {Array} notifications - Array notifikasi
   * @returns {string} HTML untuk notifikasi
   */
  static renderNotifications(notifications) {
    if (!notifications || notifications.length === 0) {
      return `
        <div class="notification-section">
          <h3>🔔 Notifikasi Terbaru</h3>
          <div class="notification-empty">
            <p>Belum ada notifikasi</p>
          </div>
        </div>
      `;
    }

    const unreadCount = notifications.filter(n => !n.read).length;

    return `
      <div class="notification-section">
        <div class="notification-header">
          <h3>🔔 Notifikasi Terbaru</h3>
          ${unreadCount > 0 ? `<span class="notification-badge">${unreadCount}</span>` : ''}
        </div>
        <div class="notification-list">
          ${notifications.map(notification => `
            <div class="notification-item ${notification.read ? 'read' : 'unread'}" data-id="${notification.id}">
              <div class="notification-icon">
                <img src="${notification.icon}" alt="Notification icon" onerror="this.src='/favicon.png'">
              </div>
              <div class="notification-content">
                <div class="notification-title">${notification.title}</div>
                <div class="notification-body">${notification.body}</div>
                <div class="notification-time">${this.formatTime(notification.timestamp)}</div>
              </div>
              <button class="notification-close" onclick="NotificationDisplay.removeNotification('${notification.id}')">
                ×
              </button>
            </div>
          `).join('')}
        </div>
        ${notifications.length > 0 ? `
          <div class="notification-actions">
            <button class="btn btn-link" onclick="NotificationDisplay.clearAllNotifications()">
              Hapus Semua
            </button>
            <a href="#/notification-settings" class="btn btn-link">Pengaturan</a>
          </div>
        ` : ''}
      </div>
    `;
  }

  /**
   * Format waktu untuk notifikasi
   * @param {string} timestamp - Timestamp ISO
   * @returns {string} Waktu yang diformat
   */
  static formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;

    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Baru saja';
    if (minutes < 60) return `${minutes}m lalu`;
    if (hours < 24) return `${hours}j lalu`;
    if (days < 7) return `${days}h lalu`;

    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
