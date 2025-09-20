import HomePresenter from '../pages/home/home-presenter';
import AboutPage from '../pages/about/about-page';
import LoginPage from '../pages/login/login-page';
import RegisterPage from '../pages/register/register-page';
import StoryListPresenter from '../pages/story-list/story-list-presenter';
import AddStoryPresenter from '../pages/add-story/add-story-presenter';
import LogoutPage from '../pages/logout/logout-page';
import NotificationSettingsPage from '../pages/settings/notification-settings-page';

const routes = {
  '/': () => new HomePresenter(),
  '/home': () => new HomePresenter(),
  '/about': () => new AboutPage(),
  '/login': () => new LoginPage(),
  '/register': () => new RegisterPage(),
  '/story-list': () => new StoryListPresenter(),
  '/add-story': () => new AddStoryPresenter(),
  '/logout': () => new LogoutPage(),
  '/notification-settings': () => new NotificationSettingsPage(),
};

export default routes;
