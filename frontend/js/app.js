/**
 * LifeOS AI - Main Application Entry Point
 */

import { store } from './store.js';
import { router } from './router.js';
import { renderNavbar } from './components/navbar.js';

// Page imports
import { renderLogin, renderRegister } from './pages/auth.js';
import { renderDashboard } from './pages/dashboard.js';
import { renderRoadmapList } from './pages/roadmaps.js';
import { renderRoadmapDetail, renderTopicDetail } from './pages/roadmap-detail.js';
import { renderProgress } from './pages/progress.js';
import { renderProfile } from './pages/profile.js';
import {
  renderAdminDashboard,
  renderAdminRoadmaps,
  renderAdminRoadmapForm,
  renderAdminUsers,
} from './pages/admin.js';

async function initApp() {
  // Wait for auth to resolve before routing
  await store.initAuth();

  // Register routes
  router.addRoute('/', async () => {
    if (store.state.isAuthenticated) {
      router.navigate('/dashboard');
    } else {
      router.navigate('/roadmaps');
    }
  });

  // Auth routes
  router.addRoute('/login', renderLogin, { guestOnly: true });
  router.addRoute('/register', renderRegister, { guestOnly: true });

  // User routes
  router.addRoute('/dashboard', renderDashboard, { requiresAuth: true });
  router.addRoute('/progress', renderProgress, { requiresAuth: true });
  router.addRoute('/profile', renderProfile, { requiresAuth: true });

  // Roadmap routes
  router.addRoute('/roadmaps', renderRoadmapList);
  router.addRoute('/roadmaps/:slug/topics/:topicSlug', renderTopicDetail);
  router.addRoute('/roadmaps/:slug', renderRoadmapDetail);

  // Admin routes
  router.addRoute('/admin', renderAdminDashboard, { requiresAdmin: true });
  router.addRoute('/admin/roadmaps/create', () => renderAdminRoadmapForm({}), { requiresAdmin: true });
  router.addRoute('/admin/roadmaps/:id/edit', (params) => renderAdminRoadmapForm(params), { requiresAdmin: true });
  router.addRoute('/admin/roadmaps', renderAdminRoadmaps, { requiresAdmin: true });
  router.addRoute('/admin/users', renderAdminUsers, { requiresAdmin: true });

  // Handle unauthorized events
  window.addEventListener('lifeos:unauthorized', () => {
    store.setState({ user: null, isAuthenticated: false, isAdmin: false });
    router.navigate('/login');
  });

  // Initial navigation
  await router.handleRoute();
}

// Start app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
