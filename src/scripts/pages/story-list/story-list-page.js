/**
 * Kelas untuk menangani halaman daftar cerita kuliner
 * Mengelola tampilan daftar cerita, peta, dan navigasi halaman
 */
import { getStories } from '../../data/api.js';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

/**
 * Kelas StoryListPage yang bertanggung jawab untuk halaman daftar cerita
 */
export default class StoryListPage {
  /**
   * Konstruktor kelas StoryListPage
   * Menginisialisasi properti untuk cerita, peta, dan paginasi
   */
  constructor() {
    this.stories = [];
    this.map = null;
    this.markers = [];
    this.currentPage = 1;
    this.pageSize = 10;
  }

  /**
   * Merender template HTML untuk halaman daftar cerita
   * @returns {Promise<string>} String HTML untuk halaman daftar cerita
   */
  async render() {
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
          <span id="page-info">Page ${this.currentPage}</span>
          <button id="next-page" class="btn">Next</button>
        </div>
      </section>
    `;
  }

  /**
   * Menjalankan logika setelah elemen dirender
   * Menginisialisasi peta, memuat cerita, dan menambahkan event listener
   */
  async afterRender() {
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.hash = '#/login';
      return;
    }

    this.initializeMap();
    await this.loadStories();

    // Event listeners untuk tombol kontrol
    document.getElementById('add-story-btn').addEventListener('click', () => {
      window.location.hash = '#/add-story';
    });

    document.getElementById('logout-btn').addEventListener('click', () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.hash = '#/login';
    });

    document.getElementById('prev-page').addEventListener('click', () => {
      if (this.currentPage > 1) {
        this.currentPage--;
        this.loadStories();
      }
    });

    document.getElementById('next-page').addEventListener('click', () => {
      this.currentPage++;
      this.loadStories();
    });
  }

  /**
   * Menginisialisasi peta Leaflet untuk menampilkan lokasi cerita
   * Mengatur layer, kontrol, dan event untuk rendering yang tepat
   */
  initializeMap() {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }

    const mapElement = document.getElementById('story-map');
    if (!mapElement) return;

    //  ikon marker default Leaflet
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

    // 🔑 PERBAIKAN: pastikan rendering yang tepat
    this.map.whenReady(() => {
      setTimeout(() => {
        this.map.invalidateSize();
        this.map.setView([-2.5489, 118.0149], 5);
      }, 400);
    });

    // Event listener untuk resize window
    window.addEventListener('resize', () => {
      setTimeout(() => this.map.invalidateSize(), 200);
    });
  }

  /**
   * Memuat cerita dari API berdasarkan halaman saat ini
   * Memperbarui daftar cerita, marker peta, dan kontrol paginasi
   */
  async loadStories() {
    try {
      const token = localStorage.getItem('token');
      const result = await getStories({ page: this.currentPage, size: this.pageSize, location: 1 }, token);

      if (result.error) {
        console.error('Failed to load stories:', result.message);
        return;
      }

      this.stories = result.listStory || [];
      this.renderStories();
      this.updateMapMarkers();
      this.updatePagination();

      // 🔑 PERBAIKAN: refresh peta lagi setelah render list
      if (this.map) {
        setTimeout(() => this.map.invalidateSize(), 300);
      }
    } catch (error) {
      console.error('Error loading stories:', error);
    }
  }

  /**
   * Merender daftar cerita ke dalam elemen HTML
   * Menambahkan event listener untuk klik pada item cerita
   */
  renderStories() {
    const storyListElement = document.getElementById('story-list');
    if (!storyListElement) return;

    storyListElement.innerHTML = this.stories.map(story => `
      <div class="story-item" data-id="${story.id}">
        <img src="${story.photoUrl}" alt="Culinary story by ${story.name}" class="story-image">
        <div class="story-details">
          <h3>${story.name}</h3>
          <p>${story.description}</p>
          <small>${new Date(story.createdAt).toLocaleDateString()}</small>
        </div>
      </div>
    `).join('');

    // Event listener untuk klik pada item cerita
    storyListElement.querySelectorAll('.story-item').forEach(item => {
      item.addEventListener('click', () => {
        const story = this.stories.find(s => s.id === item.dataset.id);
        if (story && story.lat && story.lon) {
          this.map.setView([story.lat, story.lon], 15);
          this.markers.forEach(marker => {
            if (marker.options.storyId === story.id) marker.openPopup();
          });
        }
      });
    });
  }

  /**
   * Memperbarui marker pada peta berdasarkan cerita yang dimuat
   */
  updateMapMarkers() {
    if (!this.map) return;

    this.markers.forEach(marker => this.map.removeLayer(marker));
    this.markers = [];

    this.stories.forEach(story => {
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
   * Memperbarui informasi paginasi pada UI
   */
  updatePagination() {
    document.getElementById('page-info').textContent = `Page ${this.currentPage}`;
    document.getElementById('prev-page').disabled = this.currentPage === 1;
  }
}
