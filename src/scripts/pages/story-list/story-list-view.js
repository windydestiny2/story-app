/**
 * View untuk menampilkan daftar cerita kuliner
 * Bertanggung jawab atas rendering HTML dan manipulasi DOM
 */
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export default class StoryListView {
  /**
   * Konstruktor kelas StoryListView
   */
  constructor() {
    this.map = null;
    this.markers = [];
  }

  /**
   * Merender template HTML untuk halaman daftar cerita
   * @returns {string} String HTML untuk halaman daftar cerita
   */
  render() {
    return `
      <section class="container">
        <h1>Cerita Kuliner dari Berbagai Daerah</h1>
        <div class="story-controls">
          <button id="add-story-btn" class="btn btn-primary">Add New Story</button>
          <button id="logout-btn" class="btn btn-secondary">Logout</button>
        </div>
        <div class="story-content">
          <div class="story-map" id="story-map"></div>
          <div class="story-list" id="story-list"></div>
        </div>
        <div class="pagination">
          <button id="prev-page" class="btn">Previous</button>
          <span id="page-info">Page 1</span>
          <button id="next-page" class="btn">Next</button>
        </div>
      </section>
    `;
  }

  /**
   * Menginisialisasi peta Leaflet
   */
  initializeMap() {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }

    const mapElement = document.getElementById('story-map');
    if (!mapElement) return;

    // Ikon marker default Leaflet
    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: '/images/marker-icon-2x.png',
      iconUrl: '/images/marker-icon.png',
      shadowUrl: '/images/marker-shadow.png',
    });

    // Inisialisasi peta dengan koordinat Indonesia
    this.map = L.map('story-map').setView([-2.5489, 118.0149], 5);

    // Layer peta OpenStreetMap
    const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 18,
      minZoom: 3,
      keepBuffer: 2
    });

    // Layer peta satelit
    const satelliteLayer = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: '© Esri, Maxar, Earthstar Geographics, and the GIS User Community',
        maxZoom: 18,
        minZoom: 3,
        keepBuffer: 2
      }
    );

    osmLayer.addTo(this.map);
    L.control.layers({ 'OpenStreetMap': osmLayer, 'Satellite': satelliteLayer }).addTo(this.map);

    // Event listener untuk resize window
    window.addEventListener('resize', () => {
      setTimeout(() => this.map.invalidateSize(), 200);
    });
  }

  /**
   * Merender daftar cerita ke dalam elemen HTML
   * @param {Array} stories - Array cerita
   */
  renderStories(stories) {
    const storyListElement = document.getElementById('story-list');
    if (!storyListElement) return;

    storyListElement.innerHTML = stories.map(story => `
      <div class="story-item" data-id="${story.id}">
        <img src="${story.photoUrl}" alt="Culinary story by ${story.name}" class="story-image">
        <div class="story-details">
          <h3>${story.name}</h3>
          <p>${story.description}</p>
          <small>${new Date(story.createdAt).toLocaleDateString()}</small>
        </div>
      </div>
    `).join('');
  }

  /**
   * Memperbarui marker pada peta berdasarkan cerita
   * @param {Array} stories - Array cerita
   */
  updateMapMarkers(stories) {
    if (!this.map) return;

    this.markers.forEach(marker => this.map.removeLayer(marker));
    this.markers = [];

    stories.forEach(story => {
      if (story.lat && story.lon) {
        const marker = L.marker([story.lat, story.lon], { storyId: story.id })
          .addTo(this.map)
          .bindPopup(`
            <div class="popup-content">
              <img src="${story.photoUrl}" alt="Culinary story by ${story.name}" class="popup-image">
              <h4>${story.name}</h4>
              <p>${story.description}</p>
              <small>${new Date(story.createdAt).toLocaleDateString()}</small>
            </div>
          `);
        this.markers.push(marker);
      }
    });
  }

  /**
   * Memperbarui informasi paginasi
   * @param {number} currentPage - Halaman saat ini
   */
  updatePagination(currentPage) {
    document.getElementById('page-info').textContent = `Page ${currentPage}`;
    document.getElementById('prev-page').disabled = currentPage === 1;
  }

  /**
   * Menambahkan event listener untuk tombol kontrol
   * @param {Function} onAddStory - Callback untuk tombol add story
   * @param {Function} onLogout - Callback untuk tombol logout
   * @param {Function} onPrevPage - Callback untuk tombol previous page
   * @param {Function} onNextPage - Callback untuk tombol next page
   * @param {Function} onStoryClick - Callback untuk klik item cerita
   */
  bindEvents(onAddStory, onLogout, onPrevPage, onNextPage, onStoryClick) {
    document.getElementById('add-story-btn').addEventListener('click', onAddStory);
    document.getElementById('logout-btn').addEventListener('click', onLogout);
    document.getElementById('prev-page').addEventListener('click', onPrevPage);
    document.getElementById('next-page').addEventListener('click', onNextPage);

    const storyListElement = document.getElementById('story-list');
    if (storyListElement) {
      storyListElement.addEventListener('click', (event) => {
        const item = event.target.closest('.story-item');
        if (item) {
          onStoryClick(item.dataset.id);
        }
      });
    }
  }

  /**
   * Membersihkan peta dan marker
   */
  destroy() {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
    this.markers = [];
  }
}
