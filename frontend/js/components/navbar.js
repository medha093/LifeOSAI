/**
 * LifeOS AI - Navigation Bar Component
 */

import { store } from '../store.js';
import { router } from '../router.js';

export function renderNavbar() {
  const navContainer = document.getElementById('navbar-container');
  if (!navContainer) return;

  const { user, isAuthenticated, isAdmin } = store.state;
  const currentPath = router.getCurrentPath();

  const isCurrent = (path) => currentPath === path || (path !== '/' && currentPath.startsWith(path));

  let linksHtml = `
    <a href="#/roadmaps" class="nav-link ${isCurrent('/roadmaps') ? 'active' : ''}">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/><path d="M6 6h10"/><path d="M6 10h10"/></svg>
      Roadmaps
    </a>
  `;

  if (isAuthenticated) {
    linksHtml += `
      <a href="#/dashboard" class="nav-link ${isCurrent('/dashboard') ? 'active' : ''}">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>
        Dashboard
      </a>
      <a href="#/progress" class="nav-link ${isCurrent('/progress') ? 'active' : ''}">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
        Progress
      </a>
    `;

    if (isAdmin) {
      linksHtml += `
        <a href="#/admin" class="nav-link ${isCurrent('/admin') ? 'active' : ''}">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2"><path d="M12 2v20"/><path d="m17 5-5-3-5 3v6.8a10 10 0 0 0 5 8.7 10 10 0 0 0 5-8.7V5Z"/></svg>
          <span style="color:#fcd34d;">Admin CMS</span>
        </a>
      `;
    }
  }

  let actionsHtml = '';
  if (isAuthenticated && user) {
    actionsHtml = `
      <div style="display:flex;align-items:center;gap:12px;">
        <a href="#/profile" class="btn btn-secondary btn-sm" style="border-radius:var(--radius-full);padding:4px 12px 4px 6px;">
          <img src="${user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}" alt="${user.name}" style="width:26px;height:26px;border-radius:50%;object-fit:cover;">
          <span style="font-weight:600;font-size:0.85rem;">${user.name.split(' ')[0]}</span>
          ${isAdmin ? `<span class="badge badge-amber" style="padding:1px 6px;font-size:0.65rem;">ADMIN</span>` : ''}
        </a>
        <button id="nav-logout-btn" class="btn btn-secondary btn-icon" title="Sign Out">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
        </button>
      </div>
    `;
  } else {
    actionsHtml = `
      <div style="display:flex;align-items:center;gap:10px;">
        <a href="#/login" class="btn btn-secondary btn-sm">Sign In</a>
        <a href="#/register" class="btn btn-primary btn-sm">Get Started</a>
      </div>
    `;
  }

  navContainer.innerHTML = `
    <header class="navbar">
      <div class="nav-inner">
        <a href="#/" class="brand-logo">
          <div class="brand-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 2 2 7l10 5 10-5-10-5Z"/>
              <path d="m2 17 10 5 10-5"/>
              <path d="m2 12 10 5 10-5"/>
            </svg>
          </div>
          <span class="brand-text">LifeOS AI</span>
          <span class="brand-badge">Learning</span>
        </a>

        <nav class="nav-links">
          ${linksHtml}
        </nav>

        <div class="nav-actions">
          ${actionsHtml}
        </div>
      </div>
    </header>
  `;

  document.getElementById('nav-logout-btn')?.addEventListener('click', async () => {
    await store.logout();
    router.navigate('/login');
  });
}
