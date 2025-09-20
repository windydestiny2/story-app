/**
 * Presenter untuk halaman penambahan cerita kuliner
 * Menghubungkan Model dan View, mengatur logika presentasi
 */
import AddStoryModel from './add-story-model.js';
import AddStoryView from './add-story-view.js';
import NotificationManager from '../../utils/notification-manager-updated.js';

export default class AddStoryPresenter {
  /**
   * Konstruktor kelas AddStoryPresenter
   */
  constructor() {
    this.model = new AddStoryModel();
    this.view = new AddStoryView();
    this.notificationManager = new NotificationManager();
  }

  /**
   * Merender halaman penambahan cerita
   * @returns {Promise<string>} HTML halaman
   */
  async render() {
    return this.view.render();
  }

  /**
   * Menjalankan logika setelah render halaman
   */
  async afterRender() {
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.hash = '#/login';
      return;
    }

    this.view.initializeMap();
    this.bindEvents();
  }

  /**
   * Mengikat event listener untuk form dan peta
   */
  bindEvents() {
    const form = document.getElementById('add-story-form');
    const cancelBtn = document.getElementById('cancel-btn');

    cancelBtn.addEventListener('click', () => {
      window.location.hash = '#/story-list';
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      await this.handleSubmit();
    });

    // Event untuk klik pada peta
    this.view.map.on('click', (e) => {
      this.model.setLocation(e.latlng.lat, e.latlng.lng);

      if (this.marker) {
        this.marker.setLatLng(e.latlng);
      } else {
        this.marker = L.marker(e.latlng).addTo(this.view.map);
      }
    });
  }

  /**
   * Menangani submit form
   */
  async handleSubmit() {
    this.view.clearMessages();

    const form = document.getElementById('add-story-form');
    const description = form.description.value.trim();
    const photo = form.photo.files[0];

    const validation = this.model.validateData(description, photo);
    if (!validation.isValid) {
      this.view.renderErrors(validation.errors);
      return;
    }

    const token = localStorage.getItem('token');
    const result = await this.model.submitStory({ description, photo }, token);

    this.view.renderMessage(result.message, !result.success);

    if (result.success) {
      // Show push notification if supported
      try {
        await this.notificationManager.init();
        if (this.notificationManager.isNotificationSupported()) {
          await this.notificationManager.showStoryNotification({
            id: result.data?.id || 'unknown',
            description: description
          });
        }
      } catch (error) {
        console.error('Failed to show notification:', error);
      }

      setTimeout(() => {
        window.location.hash = '#/story-list';
      }, 1500);
    }
  }
}
