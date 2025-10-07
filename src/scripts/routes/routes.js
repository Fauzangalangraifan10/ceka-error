import HomePage from '../pages/home/home-page.js';
import AddStoryPage from '../pages/add/add-story.js';
import LoginPage from '../pages/auth/login-page.js';
import RegisterPage from '../pages/auth/register-page.js';
import DetailPage from '../pages/detail/detail-page.js';
import SavedPage from '../pages/saved/saved-page.js';
import Auth from '../data/auth.js';

const routes = {
  '/': HomePage,
  '/add': AddStoryPage,
  '/login': LoginPage,
  '/register': RegisterPage,
  '/detail/:id': DetailPage,
  '/saved': SavedPage,
};

const detectRoute = () => {
  const hash = window.location.hash.slice(1) || '/';
  
  // 1. Membersihkan dan memecah URL
  // Contoh: '/detail/story-id' -> ['detail', 'story-id']
  // Contoh: '/add' -> ['add']
  const urlParts = hash.replace(/^\//, '').split('/');
  
  let routeKey;

  // 2. Logika pencocokan rute yang lebih eksplisit
  if (urlParts[0] === 'detail' && urlParts.length > 1) {
    routeKey = '/detail/:id'; // Cocokkan dengan rute dinamis
  } else if (routes[`/${urlParts[0]}`]) {
    routeKey = `/${urlParts[0]}`; // Cocokkan dengan rute statis
  } else {
    routeKey = '/'; // Fallback jika tidak ada yang cocok
  }
  
  let targetPage = routes[routeKey];
  const isLoggedIn = Auth.isUserLoggedIn();

  // 3. Terapkan 'Route Guard'
  const guestPages = ['/login', '/register'];
  const protectedRoutes = ['/', '/add', '/detail/:id', '/saved'];

  if (isLoggedIn) {
    if (guestPages.includes(routeKey)) {
      window.location.hash = '#/';
      return routes['/'];
    }
  } else {
    if (protectedRoutes.includes(routeKey)) {
      window.location.hash = '#/login';
      return routes['/login'];
    }
  }

  // 4. Jika rute tidak valid setelah semua cek, arahkan ke halaman default
  if (!targetPage) {
    window.location.hash = isLoggedIn ? '#/' : '#/login';
    return isLoggedIn ? routes['/'] : routes['/login'];
  }
  
  return targetPage;
};

export { routes, detectRoute };