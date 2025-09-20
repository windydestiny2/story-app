/**
 * Kelas untuk menangani halaman penambahan cerita kuliner baru
 * Mengelola form input, validasi, dan integrasi dengan peta Leaflet
 */
import { addStory } from '../../data/api.js';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

/**
 * Kelas AddStoryPage yang bertanggung jawab untuk halaman penambahan cerita
 */
export default class AddStoryPage {
  /**
   * Konstruktor kelas AddStoryPage
   * Menginisialisasi properti untuk peta dan lokasi terpilih
   */
  constructor() {
    this.map = null;
    this.marker = null;
    this.selectedLat = null;
    this.selectedLon = null;
  }

  /**
   * Merender template HTML untuk halaman penambahan cerita
   * @returns {Promise<string>} String HTML untuk form penambahan cerita
   */
  async render() {
    return `
      <section class="container">
        <h1>Add New Culinary Story</h1>
        <form id="add-story-form" enctype="multipart/form-data" novalidate>
          <div class="form-group">
            <label for="description">Description:</label>
            <textarea id="description" name="description" required aria-describedby="description-error"></textarea>
            <span id="description-error" class="error-message" role="alert"></span>
          </div>
          <div class="form-group">
            <label for="photo">Photo (max 1MB):</label>
            <input type="file" id="photo" name="photo" accept="image/*" required aria-describedby="photo-error">
            <span id="photo-error" class="error-message" role="alert"></span>
          </div>
          <div class="form-group">
            <label>Choose Location on Map:</label>
            <div id="add-story-map" style="height: 300px;"></div>
            <span id="location-error" class="error-message" role="alert"></span>
          </div>
          <button type="submit" class="btn btn-primary">Submit</button>
          <button type="button" id="cancel-btn" class="btn btn-secondary">Cancel</button>
        </form>
        <div id="message" class="message" role="alert"></div>
      </section>
    `;
  }

  /**
   * Menjalankan logika setelah elemen dirender
   * Menginisialisasi peta, menambahkan event listener untuk form
   */
  async afterRender() {
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.hash = '#/login';
      return;
    }

    this.initializeMap();

    const form = document.getElementById('add-story-form');
    const messageDiv = document.getElementById('message');
    const cancelBtn = document.getElementById('cancel-btn');

    cancelBtn.addEventListener('click', () => {
      window.location.hash = '#/story-list';
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      // Bersihkan pesan sebelumnya
      messageDiv.textContent = '';
      document.querySelectorAll('.error-message').forEach(el => el.textContent = '');

      const description = form.description.value.trim();
      const photo = form.photo.files[0];

      let isValid = true;
      if (!description) {
        document.getElementById('description-error').textContent = 'Description is required';
        isValid = false;
      }
      if (!photo) {
        document.getElementById('photo-error').textContent = 'Photo is required';
        isValid = false;
      } else if (photo.size > 1024 * 1024) {
        document.getElementById('photo-error').textContent = 'Photo must be less than 1MB';
        isValid = false;
      }
      if (this.selectedLat === null || this.selectedLon === null) {
        document.getElementById('location-error').textContent = 'Location must be selected on the map';
        isValid = false;
      }

      if (!isValid) return;

      try {
        // Panggil API untuk menambahkan cerita baru
        const result = await addStory({ description, photo, lat: this.selectedLat, lon: this.selectedLon }, token);
        if (result.error) {
          messageDiv.textContent = result.message || 'Failed to add story';
          messageDiv.classList.add('error');
          messageDiv.classList.remove('success');
        } else {
          messageDiv.textContent = 'Story added successfully! Redirecting...';
          messageDiv.classList.add('success');
          messageDiv.classList.remove('error');
          // Redirect ke halaman daftar cerita setelah 1.5 detik
          setTimeout(() => {
            window.location.hash = '#/story-list';
          }, 1500);
        }
      } catch (error) {
        messageDiv.textContent = 'An error occurred. Please try again.';
      }
    });
  }

  /**
   * Menginisialisasi peta Leaflet untuk pemilihan lokasi
   * Mengatur marker, event klik, dan perbaikan ukuran peta
   */
  initializeMap() {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }

    // Perbaiki path ikon marker default Leaflet
    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: '/images/marker-icon-2x.png',
      iconUrl: '/images/marker-icon.png',
      shadowUrl: '/images/marker-shadow.png',
    });

    this.map = L.map('add-story-map').setView([-2.5489, 118.0149], 5);

    const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 18,
      minZoom: 3,
      keepBuffer: 2
    });

    osmLayer.addTo(this.map);

    // Perbaiki ukuran peta setelah kontainer dirender
    setTimeout(() => {
      this.map.invalidateSize();
    }, 300);

    // Invalidate ukuran saat window di-resize
    window.addEventListener('resize', () => {
      setTimeout(() => {
        this.map.invalidateSize();
      }, 100);
    });

    // Event listener untuk klik pada peta untuk memilih lokasi
    this.map.on('click', (e) => {
      this.selectedLat = e.latlng.lat;
      this.selectedLon = e.latlng.lng;

      if (this.marker) {
        this.marker.setLatLng(e.latlng);
      } else {
        this.marker = L.marker(e.latlng).addTo(this.map);
      }
    });
  }
}
