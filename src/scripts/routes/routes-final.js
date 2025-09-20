import HomePage from '../pages/home/home-page-final.js';
import LoginPage from '../pages/login/login-page.js';
import RegisterPage from '../pages/register/register-page.js';
import LogoutPage from '../pages/logout/logout-page.js';
import StoryListPage from '../pages/story-list/story-list-page.js';
import AddStoryPage from '../pages/add-story/add-story-page-final.js';
import NotificationSettingsPage from '../pages/settings/notification-settings-page.js';

const routes = {
  '/': () => new HomePage(),
  '/login': () => new LoginPage(),
  '/register': () => new RegisterPage(),
  '/logout': () => new LogoutPage(),
  '/story-list': () => new StoryListPage(),
  '/add-story': () => new AddStoryPage(),
  '/notification-settings': () => new NotificationSettingsPage(),
};

export default routes;
