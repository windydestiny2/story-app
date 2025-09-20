/**
 * Kelas untuk menangani halaman logout
 * Menghapus token dan data user dari localStorage dan mengarahkan ke halaman login
 */
export default class LogoutPage {
  /**
   * Merender halaman logout (bisa kosong atau pesan singkat)
   * @returns {Promise<string>} String HTML kosong atau pesan
   */
  async render() {
    return `
      <section class="container">
        <h1>Logging out...</h1>
        <p>You will be redirected to the login page shortly.</p>
      </section>
    `;
  }

  /**
   * Menjalankan logika setelah render halaman
   * Menghapus token dan data user, lalu redirect ke login
   */
  async afterRender() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    // Redirect ke halaman login setelah logout
    setTimeout(() => {
      window.location.hash = '#/login';
    }, 1000);
  }
}
