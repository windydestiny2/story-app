/**
 * View untuk halaman penambahan cerita kuliner
 * Bertanggung jawab atas rendering form dan manipulasi DOM
 */
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export default class AddStoryView {
  /**
   * Konstruktor kelas AddStoryView
   */
  constructor() {
    this.map = null;
    this.marker = null;
  }

  /**
   * Merender template HTML untuk halaman penambahan cerita
   * @returns {string} String HTML form
   */
  render() {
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
   * Menginisialisasi peta Leaflet untuk pemilihan lokasi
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
  }

  /**
   * Mengatur marker pada lokasi tertentu
   * @param {number} lat - Latitude
   * @param {number} lon - Longitude
   */
  setMarker(lat, lon) {
    const latlng = L.latLng(lat, lon);
    if (this.marker) {
      this.marker.setLatLng(latlng);
    } else {
      this.marker = L.marker(latlng).addTo(this.map);
    }
  }

  /**
   * Merender pesan error validasi
   * @param {Object} errors - Objek error validasi
   */
  renderErrors(errors) {
    document.getElementById('description-error').textContent = errors.description || '';
    document.getElementById('photo-error').textContent = errors.photo || '';
    document.getElementById('location-error').textContent = errors.location || '';
  }

  /**
   * Merender pesan status (success atau error)
   * @param {string} message - Pesan status
   * @param {boolean} isError - Apakah pesan error
   */
  renderMessage(message, isError) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = message;
    if (isError) {
      messageDiv.classList.add('error');
      messageDiv.classList.remove('success');
    } else {
      messageDiv.classList.add('success');
      messageDiv.classList.remove('error');
    }
  }

  /**
   * Mengosongkan pesan error dan status
   */
  clearMessages() {
    this.renderErrors({});
    this.renderMessage('', false);
  }
}
