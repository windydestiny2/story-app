/**
 * Presenter untuk halaman daftar cerita kuliner
 * Menghubungkan Model dan View, mengatur logika presentasi
 */
import StoryListModel from './story-list-model.js';
import StoryListView from './story-list-view.js';

export default class StoryListPresenter {
  /**
   * Konstruktor kelas StoryListPresenter
   */
  constructor() {
    this.model = new StoryListModel();
    this.view = new StoryListView();
  }

  /**
   * Merender halaman daftar cerita
   * @returns {Promise<string>} HTML halaman
   */
  async render() {
    return this.view.render();
  }

  /**
   * Menjalankan logika setelah render halaman
   */
  async afterRender() {
    this.view.initializeMap();

    const token = localStorage.getItem('token');
    if (!token) {
      window.location.hash = '#/login';
      return;
    }

    await this.loadStories();

    this.view.bindEvents(
      () => { window.location.hash = '#/add-story'; },
      () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.hash = '#/login';
      },
      () => this.prevPage(),
      () => this.nextPage(),
      (id) => this.onStoryClick(id)
    );
  }

  /**
   * Memuat cerita dari model dan memperbarui view
   */
  async loadStories() {
    try {
      const token = localStorage.getItem('token');
      const { stories, currentPage } = await this.model.fetchStories(this.model.getCurrentPage(), this.model.pageSize, token);
      this.view.renderStories(stories);
      this.view.updateMapMarkers(stories);
      this.view.updatePagination(currentPage);
    } catch (error) {
      console.error('Error loading stories:', error);
    }
  }

  /**
   * Navigasi ke halaman sebelumnya
   */
  async prevPage() {
    if (this.model.getCurrentPage() > 1) {
      this.model.setCurrentPage(this.model.getCurrentPage() - 1);
      await this.loadStories();
    }
  }

  /**
   * Navigasi ke halaman berikutnya
   */
  async nextPage() {
    this.model.setCurrentPage(this.model.getCurrentPage() + 1);
    await this.loadStories();
  }

  /**
   * Menangani klik pada item cerita
   * @param {string} id - ID cerita
   */
  onStoryClick(id) {
    const story = this.model.getStoryById(id);
    if (story && story.lat && story.lon) {
      this.view.map.setView([story.lat, story.lon], 15);
      this.view.markers.forEach(marker => {
        if (marker.options.storyId === id) marker.openPopup();
      });
    }
  }
}
