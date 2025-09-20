/**
 * Model untuk mengelola data penambahan cerita kuliner
 * Bertanggung jawab atas validasi dan pengiriman data ke API
 */
import { addStory } from '../../data/api.js';

export default class AddStoryModel {
  /**
   * Konstruktor kelas AddStoryModel
   */
  constructor() {
    this.selectedLat = null;
    this.selectedLon = null;
  }

  /**
   * Mengatur lokasi terpilih
   * @param {number} lat - Latitude
   * @param {number} lon - Longitude
   */
  setLocation(lat, lon) {
    this.selectedLat = lat;
    this.selectedLon = lon;
  }

  /**
   * Mendapatkan lokasi terpilih
   * @returns {Object} Objek dengan lat dan lon
   */
  getLocation() {
    return { lat: this.selectedLat, lon: this.selectedLon };
  }

  /**
   * Memvalidasi data form
   * @param {string} description - Deskripsi cerita
   * @param {File} photo - File foto
   * @returns {Object} Objek hasil validasi
   */
  validateData(description, photo) {
    const errors = {};

    if (!description || description.trim() === '') {
      errors.description = 'Description is required';
    }

    if (!photo) {
      errors.photo = 'Photo is required';
    } else if (photo.size > 1024 * 1024) {
      errors.photo = 'Photo must be less than 1MB';
    }

    if (this.selectedLat === null || this.selectedLon === null) {
      errors.location = 'Location must be selected on the map';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }

  /**
   * Mengirim data cerita baru ke API
   * @param {Object} data - Data cerita
   * @param {string} token - Token autentikasi
   * @returns {Promise<Object>} Hasil pengiriman
   */
  async submitStory(data, token) {
    try {
      const result = await addStory({
        description: data.description,
        photo: data.photo,
        lat: this.selectedLat,
        lon: this.selectedLon
      }, token);

      if (result.error) {
        throw new Error(result.message || 'Failed to add story');
      }

      return { success: true, message: 'Story added successfully!' };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }
}
