/**
 * LifeOS AI - SPA Router
 */

import { renderNavbar } from './components/navbar.js';
import { store } from './store.js';

class Router {
  constructor() {
    this.routes = [];
    this.currentPath = '/';
    window.addEventListener('hashchange', () => this.handleRoute());
    window.addEventListener('popstate', () => this.handleRoute());
  }

  addRoute(pattern, handler, options = {}) {
    // Convert /roadmaps/:slug/topics/:topicSlug to regex
    const paramNames = [];
    const regexPath = pattern.replace(/:([a-zA-Z0-9_]+)/g, (_, name) => {
      paramNames.push(name);
      return '([^/]+)';
    });

    const regex = new RegExp(`^${regexPath}$`);
    this.routes.push({ pattern, regex, paramNames, handler, options });
  }

  getCurrentPath() {
    const hash = window.location.hash.slice(1);
    if (!hash || hash === '') return '/';
    return hash.split('?')[0];
  }

  getQueryParams() {
    const hash = window.location.hash.slice(1);
    const queryString = hash.includes('?') ? hash.split('?')[1] : '';
    const params = new URLSearchParams(queryString);
    const obj = {};
    for (const [k, v] of params.entries()) {
      obj[k] = v;
    }
    return obj;
  }

  navigate(path) {
    window.location.hash = path;
  }

  async handleRoute() {
    let path = this.getCurrentPath();
    this.currentPath = path;

    // Check auth guards
    for (const route of this.routes) {
      const match = path.match(route.regex);
      if (match) {
        const params = {};
        route.paramNames.forEach((name, i) => {
          params[name] = decodeURIComponent(match[i + 1]);
        });

        // Guard: Requires Auth
        if (route.options.requiresAuth && !store.state.isAuthenticated) {
          this.navigate('/login');
          return;
        }

        // Guard: Requires Admin
        if (route.options.requiresAdmin && !store.state.isAdmin) {
          this.navigate('/dashboard');
          return;
        }

        // Guard: Guest Only (login / register)
        if (route.options.guestOnly && store.state.isAuthenticated) {
          this.navigate('/dashboard');
          return;
        }

        renderNavbar();
        const main = document.getElementById('app-main');
        if (main) {
          main.innerHTML = `<div style="display:flex;justify-content:center;padding:80px 0;"><div class="pulse-glow" style="width:36px;height:36px;border-radius:50%;background:var(--primary);"></div></div>`;
          try {
            await route.handler(params, this.getQueryParams());
          } catch (err) {
            console.error("Route handler error:", err);
            main.innerHTML = `
              <div class="card" style="text-align:center;padding:48px;max-width:500px;margin:40px auto;">
                <h3 style="color:#f43f5e;margin-bottom:12px;">Error Loading Page</h3>
                <p style="color:var(--text-secondary);margin-bottom:20px;">${err.message || 'An unexpected error occurred.'}</p>
                <a href="#/" class="btn btn-primary">Back to Home</a>
              </div>
            `;
          }
        }
        return;
      }
    }

    // Default 404
    renderNavbar();
    const main = document.getElementById('app-main');
    if (main) {
      main.innerHTML = `
        <div class="card" style="text-align:center;padding:60px 24px;max-width:550px;margin:40px auto;">
          <h1 style="font-size:3.5rem;font-weight:800;background:var(--gradient-primary);-webkit-background-clip:text;-webkit-text-fill-color:transparent;margin-bottom:8px;">404</h1>
          <h2 style="font-size:1.5rem;margin-bottom:12px;">Roadmap or Page Not Found</h2>
          <p style="color:var(--text-secondary);margin-bottom:24px;">The learning resource you are looking for does not exist or has been moved.</p>
          <a href="#/roadmaps" class="btn btn-primary">Browse All Roadmaps</a>
        </div>
      `;
    }
  }
}

export const router = new Router();
