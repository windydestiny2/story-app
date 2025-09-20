/**
 * Presenter untuk halaman penambahan cerita kuliner
 * Menghubungkan Model dan View, mengatur logika presentasi
 */
import AddStoryModel from './add-story-model.js';
import AddStoryView from './add-story-view.js';

export default class AddStoryPresenter {
  /**
   * Konstruktor kelas AddStoryPresenter
   */
  constructor() {
    this.model = new AddStoryModel();
    this.view = new AddStoryView();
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
      // Trigger push notification for successful story creation
      await this._triggerStoryNotification(description);

      setTimeout(() => {
        window.location.hash = '#/story-list';
      }, 1500);
    }
  }

  /**
   * Trigger push notification for story creation
   */
  async _triggerStoryNotification(description) {
    try {
      // Check if service worker is available
      if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
        const notificationData = {
          title: 'Story berhasil dibuat',
          options: {
            body: `Anda telah membuat story baru dengan deskripsi: ${description}`,
            icon: '/images/logo.png',
            badge: '/images/logo.png',
            tag: 'story-created',
            requireInteraction: true,
            data: {
              url: '#/story-list',
              timestamp: new Date().toISOString(),
            },
          },
        };

        // Send notification data to service worker
        navigator.serviceWorker.controller.postMessage({
          type: 'SHOW_NOTIFICATION',
          data: notificationData,
        });

        console.log('Story notification triggered successfully');
      }
    } catch (error) {
      console.error('Failed to trigger story notification:', error);
    }
  }
}
