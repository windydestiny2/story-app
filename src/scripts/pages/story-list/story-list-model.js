/**
 * Model untuk mengelola data cerita kuliner
 * Bertanggung jawab atas pengambilan data dari API
 */
import { getStories } from '../../data/api.js';

export default class StoryListModel {
  /**
   * Konstruktor kelas StoryListModel
   */
  constructor() {
    this.stories = [];
    this.currentPage = 1;
    this.pageSize = 10;
  }

  /**
   * Mengambil cerita dari API berdasarkan halaman dan ukuran halaman
   * @param {number} page - Nomor halaman
   * @param {number} size - Ukuran halaman
   * @param {string} token - Token autentikasi
   * @returns {Promise<Object>} Hasil pengambilan data
   */
  async fetchStories(page = 1, size = 10, token) {
    try {
      const result = await getStories({ page, size, location: 1 }, token);
      if (result.error) {
        throw new Error(result.message);
      }
      this.stories = result.listStory || [];
      this.currentPage = page;
      return { stories: this.stories, currentPage: this.currentPage };
    } catch (error) {
      console.error('Error fetching stories:', error);
      throw error;
    }
  }

  /**
   * Mendapatkan cerita berdasarkan ID
   * @param {string} id - ID cerita
   * @returns {Object|null} Cerita yang ditemukan atau null
   */
  getStoryById(id) {
    return this.stories.find(story => story.id === id) || null;
  }

  /**
   * Mendapatkan halaman saat ini
   * @returns {number} Halaman saat ini
   */
  getCurrentPage() {
    return this.currentPage;
  }

  /**
   * Mengatur halaman saat ini
   * @param {number} page - Nomor halaman
   */
  setCurrentPage(page) {
    this.currentPage = page;
  }
}
