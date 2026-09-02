/**
 * LifeOS AI - Profile Page
 */

import { api } from '../api.js';
import { store } from '../store.js';
import { router } from '../router.js';
import { toast } from '../components/toast.js';

export async function renderProfile() {
  const main = document.getElementById('app-main');
  const { user } = store.state;

  main.innerHTML = `
    <div style="max-width:640px;margin:0 auto;">
      <h1 style="font-size:2rem;font-weight:800;margin-bottom:24px;">Profile Settings</h1>

      <!-- Profile Card -->
      <div class="card" style="margin-bottom:20px;padding:28px;">
        <div style="display:flex;align-items:center;gap:20px;margin-bottom:24px;">
          <img 
            src="${user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}" 
            alt="${user?.name}" 
            style="width:72px;height:72px;border-radius:50%;object-fit:cover;border:3px solid var(--border-card);"
          >
          <div>
            <h2 style="font-size:1.3rem;font-weight:700;">${user?.name}</h2>
            <p style="color:var(--text-secondary);font-size:0.9rem;">${user?.email}</p>
            <div style="margin-top:6px;">
              ${user?.role === 'admin' 
                ? `<span class="badge badge-amber">Administrator</span>`
                : `<span class="badge badge-indigo">Learner</span>`
              }
            </div>
          </div>
        </div>

        <form id="profile-form">
          <div class="form-group">
            <label class="form-label" for="profile-name">Full Name</label>
            <input type="text" id="profile-name" class="form-input" value="${user?.name || ''}" required>
          </div>
          <div class="form-group">
            <label class="form-label" for="profile-email">Email Address</label>
            <input type="email" id="profile-email" class="form-input" value="${user?.email || ''}" disabled style="opacity:0.6;cursor:not-allowed;">
            <p style="font-size:0.75rem;color:var(--text-muted);">Email cannot be changed.</p>
          </div>
          <div class="form-group">
            <label class="form-label" for="profile-avatar">Avatar URL</label>
            <input type="url" id="profile-avatar" class="form-input" value="${user?.avatar || ''}" placeholder="https://...">
          </div>
          <button type="submit" id="profile-submit-btn" class="btn btn-primary">Save Changes</button>
        </form>
      </div>

      <!-- Account Info -->
      <div class="card" style="margin-bottom:20px;padding:20px 24px;">
        <h3 style="font-size:1rem;font-weight:700;margin-bottom:14px;">Account Information</h3>
        <div style="display:grid;gap:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border-subtle);">
            <span style="font-size:0.875rem;color:var(--text-secondary);">Account Type</span>
            <span style="font-weight:600;">${user?.role === 'admin' ? 'Administrator' : 'Learner'}</span>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border-subtle);">
            <span style="font-size:0.875rem;color:var(--text-secondary);">Member Since</span>
            <span style="font-weight:600;">${user?.created_at ? new Date(user.created_at).toLocaleDateString('en-US', { year:'numeric',month:'long',day:'numeric' }) : '-'}</span>
          </div>
        </div>
      </div>

      <!-- Danger Zone -->
      <div class="card" style="padding:20px 24px;border-color:rgba(244,63,94,0.3);background:rgba(244,63,94,0.04);">
        <h3 style="font-size:1rem;font-weight:700;color:#f43f5e;margin-bottom:10px;">Sign Out</h3>
        <p style="font-size:0.875rem;color:var(--text-secondary);margin-bottom:14px;">Sign out from your account on this device.</p>
        <button id="profile-logout-btn" class="btn btn-danger btn-sm">Sign Out</button>
      </div>
    </div>
  `;

  document.getElementById('profile-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('profile-submit-btn');
    btn.disabled = true;
    btn.textContent = 'Saving...';
    try {
      const res = await api.updateMe({
        name: document.getElementById('profile-name').value.trim(),
        avatar: document.getElementById('profile-avatar').value.trim() || null,
      });
      if (res.success) {
        store.setState({ user: { ...store.state.user, ...res.data } });
        toast.success('Profile updated successfully!');
        // Re-render navbar
        const { renderNavbar } = await import('../components/navbar.js');
        renderNavbar();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update profile.');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Save Changes';
    }
  });

  document.getElementById('profile-logout-btn')?.addEventListener('click', async () => {
    await store.logout();
    router.navigate('/login');
  });
}
