/**
 * LifeOS AI - Admin Panel Pages
 */

import { api } from '../api.js';
import { store } from '../store.js';
import { router } from '../router.js';
import { toast } from '../components/toast.js';
import { modal } from '../components/modal.js';

const DIFF_COLORS = { Beginner: 'emerald', Intermediate: 'amber', Advanced: 'rose' };

// =============================================================================
// Admin Dashboard
// =============================================================================
export async function renderAdminDashboard() {
  const main = document.getElementById('app-main');
  main.innerHTML = `
    <div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:28px;flex-wrap:wrap;gap:12px;">
        <div>
          <span class="badge badge-amber" style="margin-bottom:8px;">Admin Panel</span>
          <h1 style="font-size:2rem;font-weight:800;">Content Management</h1>
          <p style="color:var(--text-secondary);">Manage roadmaps, modules, topics, and users.</p>
        </div>
      </div>

      <!-- Quick Nav Cards -->
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:16px;margin-bottom:32px;">
        ${[
          { label: 'Roadmaps', icon: 'book', color: '#6366f1', href: '#/admin/roadmaps', desc: 'Create and manage learning paths' },
          { label: 'Create Roadmap', icon: 'plus', color: '#8b5cf6', href: '#/admin/roadmaps/create', desc: 'Add a new roadmap to the platform' },
          { label: 'User Management', icon: 'users', color: '#06b6d4', href: '#/admin/users', desc: 'View and manage registered users' },
        ].map(item => `
          <a href="${item.href}" class="card card-interactive" style="padding:20px;">
            <div style="width:40px;height:40px;border-radius:12px;background:${item.color}22;border:1px solid ${item.color}44;display:flex;align-items:center;justify-content:center;margin-bottom:12px;">
              ${getIcon(item.icon, item.color)}
            </div>
            <h3 style="font-size:1rem;font-weight:700;margin-bottom:4px;">${item.label}</h3>
            <p style="font-size:0.82rem;color:var(--text-secondary);">${item.desc}</p>
          </a>
        `).join('')}
      </div>

      <!-- Quick Stats -->
      <div id="admin-stats-container">
        <p style="color:var(--text-secondary);">Loading statistics...</p>
      </div>
    </div>
  `;

  // Load roadmap stats
  try {
    const res = await api.getRoadmaps({ all: true });
    const roadmaps = res.data || [];
    document.getElementById('admin-stats-container').innerHTML = `
      <h2 style="font-size:1.15rem;font-weight:700;margin-bottom:14px;">Platform Overview</h2>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;" class="grid-3">
        <div class="card" style="text-align:center;padding:18px;">
          <p style="font-size:2rem;font-weight:900;color:var(--primary-light);">${roadmaps.length}</p>
          <p style="font-size:0.85rem;color:var(--text-secondary);">Total Roadmaps</p>
        </div>
        <div class="card" style="text-align:center;padding:18px;">
          <p style="font-size:2rem;font-weight:900;color:#8b5cf6;">${roadmaps.reduce((a, r) => a + (r.total_modules || 0), 0)}</p>
          <p style="font-size:0.85rem;color:var(--text-secondary);">Total Modules</p>
        </div>
        <div class="card" style="text-align:center;padding:18px;">
          <p style="font-size:2rem;font-weight:900;color:#10b981;">${roadmaps.reduce((a, r) => a + (r.total_topics || 0), 0)}</p>
          <p style="font-size:0.85rem;color:var(--text-secondary);">Total Topics</p>
        </div>
      </div>
    `;
  } catch (e) {}
}

// =============================================================================
// Admin Roadmaps List
// =============================================================================
export async function renderAdminRoadmaps() {
  const main = document.getElementById('app-main');
  main.innerHTML = `<div style="display:flex;justify-content:center;padding:60px 0;"><div class="pulse-glow" style="width:32px;height:32px;border-radius:50%;background:var(--primary);"></div></div>`;

  let roadmaps = [];
  try {
    const res = await api.getRoadmaps({ all: true });
    roadmaps = res.data || [];
  } catch (e) {
    toast.error('Failed to load roadmaps.');
  }

  main.innerHTML = `
    <div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:24px;flex-wrap:wrap;gap:12px;">
        <div>
          <a href="#/admin" style="font-size:0.82rem;color:var(--text-muted);">&larr; Admin Panel</a>
          <h1 style="font-size:1.8rem;font-weight:800;margin-top:4px;">Roadmaps</h1>
        </div>
        <a href="#/admin/roadmaps/create" class="btn btn-primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14"/><path d="M5 12h14"/></svg>
          New Roadmap
        </a>
      </div>

      <div class="card" style="padding:0;overflow:hidden;">
        <div style="padding:14px 20px;background:rgba(255,255,255,0.03);border-bottom:1px solid var(--border-subtle);display:grid;grid-template-columns:1fr auto auto auto auto;gap:12px;font-size:0.78rem;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px;align-items:center;">
          <span>Roadmap</span><span>Modules</span><span>Topics</span><span>Status</span><span>Actions</span>
        </div>
        ${roadmaps.length === 0
          ? `<div style="text-align:center;padding:48px;color:var(--text-secondary);">No roadmaps found. <a href="#/admin/roadmaps/create" class="btn btn-primary btn-sm" style="margin-left:8px;">Create one</a></div>`
          : roadmaps.map(rm => `
            <div style="display:grid;grid-template-columns:1fr auto auto auto auto;gap:12px;padding:14px 20px;border-bottom:1px solid var(--border-subtle);align-items:center;transition:background 0.15s ease;" class="admin-row">
              <div>
                <p style="font-weight:600;font-size:0.9rem;">${rm.title}</p>
                <p style="font-size:0.78rem;color:var(--text-muted);">${rm.slug} &bull; ${rm.category} &bull; <span class="badge badge-${DIFF_COLORS[rm.difficulty] || 'indigo'}" style="padding:1px 6px;font-size:0.68rem;">${rm.difficulty}</span></p>
              </div>
              <span style="font-size:0.875rem;font-weight:600;">${rm.total_modules || 0}</span>
              <span style="font-size:0.875rem;font-weight:600;">${rm.total_topics || 0}</span>
              <span class="badge ${rm.published ? 'badge-emerald' : 'badge-rose'}" style="font-size:0.7rem;">${rm.published ? 'Published' : 'Draft'}</span>
              <div style="display:flex;gap:6px;">
                <a href="#/admin/roadmaps/${rm.id}/edit" class="btn btn-secondary btn-sm" title="Edit">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
                  Edit
                </a>
                <button class="btn btn-danger btn-sm admin-delete-rm" data-id="${rm.id}" data-title="${rm.title}">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                </button>
              </div>
            </div>
          `).join('')
        }
      </div>
    </div>
  `;

  document.querySelectorAll('.admin-delete-rm').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.id;
      const title = btn.dataset.title;
      if (!confirm(`Delete roadmap "${title}" and ALL its modules/topics? This cannot be undone.`)) return;
      try {
        await api.deleteRoadmap(id);
        toast.success(`Roadmap "${title}" deleted.`);
        renderAdminRoadmaps();
      } catch (e) {
        toast.error(e.message || 'Delete failed.');
      }
    });
  });
}

// =============================================================================
// Admin Create / Edit Roadmap
// =============================================================================
export async function renderAdminRoadmapForm(params = {}) {
  const main = document.getElementById('app-main');
  const isEdit = !!params.id;
  let editData = null;

  if (isEdit) {
    try {
      const res = await api.getRoadmaps({ all: true });
      editData = (res.data || []).find(r => String(r.id) === String(params.id));
    } catch (e) {}
  }

  main.innerHTML = `
    <div style="max-width:680px;margin:0 auto;">
      <div style="margin-bottom:24px;">
        <a href="#/admin/roadmaps" style="font-size:0.82rem;color:var(--text-muted);">&larr; Back to Roadmaps</a>
        <h1 style="font-size:1.8rem;font-weight:800;margin-top:6px;">${isEdit ? 'Edit Roadmap' : 'Create Roadmap'}</h1>
      </div>

      <div class="card" style="padding:28px;">
        <form id="roadmap-form">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;" class="grid-2">
            <div class="form-group" style="grid-column:1/-1;">
              <label class="form-label">Title *</label>
              <input type="text" id="rm-title" class="form-input" placeholder="Python Developer Roadmap" required value="${editData?.title || ''}">
            </div>
            <div class="form-group" style="grid-column:1/-1;">
              <label class="form-label">Slug * (URL-friendly identifier)</label>
              <input type="text" id="rm-slug" class="form-input" placeholder="python-developer" required value="${editData?.slug || ''}" pattern="[a-z0-9-]+">
              <p style="font-size:0.75rem;color:var(--text-muted);margin-top:4px;">Lowercase letters, numbers, and hyphens only. Must be unique.</p>
            </div>
            <div class="form-group" style="grid-column:1/-1;">
              <label class="form-label">Description</label>
              <textarea id="rm-desc" class="form-input" style="min-height:100px;resize:vertical;" placeholder="Describe what learners will achieve...">${editData?.description || ''}</textarea>
            </div>
            <div class="form-group">
              <label class="form-label">Category</label>
              <input type="text" id="rm-category" class="form-input" placeholder="Backend Development" value="${editData?.category || 'General'}">
            </div>
            <div class="form-group">
              <label class="form-label">Difficulty</label>
              <select id="rm-difficulty" class="form-select form-input">
                ${['Beginner','Intermediate','Advanced'].map(d => `<option value="${d}" ${editData?.difficulty === d ? 'selected' : ''}>${d}</option>`).join('')}
              </select>
            </div>
            <div class="form-group" style="grid-column:1/-1;">
              <label class="form-label">Thumbnail URL</label>
              <input type="url" id="rm-thumbnail" class="form-input" placeholder="https://images.unsplash.com/..." value="${editData?.thumbnail || ''}">
            </div>
            <div class="form-group" style="display:flex;align-items:center;gap:12px;">
              <input type="checkbox" id="rm-published" style="width:18px;height:18px;accent-color:var(--primary);" ${editData?.published !== false ? 'checked' : ''}>
              <label class="form-label" for="rm-published" style="margin:0;cursor:pointer;">Published (visible to learners)</label>
            </div>
          </div>

          <div style="display:flex;gap:12px;justify-content:flex-end;margin-top:20px;padding-top:16px;border-top:1px solid var(--border-subtle);">
            <a href="#/admin/roadmaps" class="btn btn-secondary">Cancel</a>
            <button type="submit" id="rm-form-submit-btn" class="btn btn-primary">
              ${isEdit ? 'Save Changes' : 'Create Roadmap'}
            </button>
          </div>
        </form>
      </div>

      <!-- Modules management for edit mode -->
      ${isEdit ? `
        <div style="margin-top:28px;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
            <h2 style="font-size:1.15rem;font-weight:700;">Modules</h2>
            <button id="add-module-btn" class="btn btn-outline btn-sm">+ Add Module</button>
          </div>
          <div id="modules-section">
            <p style="color:var(--text-secondary);">Loading modules...</p>
          </div>
        </div>
      ` : ''}
    </div>
  `;

  // Auto-slug from title
  if (!isEdit) {
    document.getElementById('rm-title')?.addEventListener('input', (e) => {
      const slug = e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      document.getElementById('rm-slug').value = slug;
    });
  }

  document.getElementById('roadmap-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('rm-form-submit-btn');
    btn.disabled = true;
    btn.textContent = isEdit ? 'Saving...' : 'Creating...';

    const payload = {
      title: document.getElementById('rm-title').value.trim(),
      slug: document.getElementById('rm-slug').value.trim().toLowerCase(),
      description: document.getElementById('rm-desc').value.trim(),
      category: document.getElementById('rm-category').value.trim(),
      difficulty: document.getElementById('rm-difficulty').value,
      thumbnail: document.getElementById('rm-thumbnail').value.trim() || null,
      published: document.getElementById('rm-published').checked,
    };

    try {
      if (isEdit) {
        await api.updateRoadmap(params.id, payload);
        toast.success('Roadmap updated successfully!');
      } else {
        const res = await api.createRoadmap(payload);
        toast.success('Roadmap created successfully!');
        router.navigate(`/admin/roadmaps/${res.data.id}/edit`);
        return;
      }
    } catch (err) {
      toast.error(err.message || 'Failed to save roadmap.');
    } finally {
      btn.disabled = false;
      btn.textContent = isEdit ? 'Save Changes' : 'Create Roadmap';
    }
  });

  if (isEdit && editData) {
    await loadModulesSection(editData.id);
    document.getElementById('add-module-btn')?.addEventListener('click', () => showModuleForm(editData.id));
  }
}

async function loadModulesSection(roadmapId) {
  const sec = document.getElementById('modules-section');
  if (!sec) return;

  try {
    const res = await api.getRoadmaps({ all: true });
    const rm = (res.data || []).find(r => String(r.id) === String(roadmapId));

    // Fetch full detail with modules
    const detailRes = await api.getRoadmapBySlug(rm?.slug);
    const roadmap = detailRes.data;
    const modules = roadmap?.modules || [];

    sec.innerHTML = modules.length === 0
      ? `<p style="color:var(--text-secondary);">No modules yet. Click "Add Module" to create the first one.</p>`
      : modules.map(mod => `
        <div class="card" style="padding:16px 20px;margin-bottom:10px;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
            <h4 style="font-size:0.95rem;font-weight:700;">${mod.title}</h4>
            <div style="display:flex;gap:6px;">
              <button class="btn btn-secondary btn-sm edit-module-btn" data-id="${mod.id}" data-title="${mod.title}" data-desc="${mod.description || ''}" data-order="${mod.order}" data-roadmap-id="${roadmapId}">Edit</button>
              <button class="btn btn-danger btn-sm delete-module-btn" data-id="${mod.id}" data-title="${mod.title}">Delete</button>
              <button class="btn btn-outline btn-sm add-topic-btn" data-module-id="${mod.id}" data-module-title="${mod.title}">+ Topic</button>
            </div>
          </div>
          <div style="padding:6px 0 0;margin-top:4px;">
            ${(mod.topics || []).map(t => `
              <div style="display:flex;align-items:center;gap:10px;padding:6px 0;border-bottom:1px solid var(--border-subtle);">
                <span style="font-size:0.75rem;color:var(--text-muted);width:20px;">${t.order}.</span>
                <span style="flex:1;font-size:0.85rem;">${t.title}</span>
                ${t.youtube_url ? `<span class="badge badge-rose" style="font-size:0.67rem;padding:1px 6px;">YT</span>` : ''}
                <button class="btn btn-secondary btn-sm edit-topic-btn" data-id="${t.id}" data-title="${t.title}" data-slug="${t.slug}" data-desc="${t.description || ''}" data-url="${t.youtube_url || ''}" data-order="${t.order}" data-module-id="${mod.id}" style="padding:3px 8px;font-size:0.75rem;">Edit</button>
                <button class="btn btn-danger btn-sm delete-topic-btn" data-id="${t.id}" data-title="${t.title}" style="padding:3px 8px;font-size:0.75rem;">Delete</button>
              </div>
            `).join('')}
            ${mod.topics?.length === 0 ? `<p style="font-size:0.8rem;color:var(--text-muted);padding:4px 0;">No topics yet.</p>` : ''}
          </div>
        </div>
      `).join('');

    // Bind buttons
    document.querySelectorAll('.edit-module-btn').forEach(btn => {
      btn.addEventListener('click', () => showModuleForm(roadmapId, {
        id: btn.dataset.id,
        title: btn.dataset.title,
        description: btn.dataset.desc,
        order: btn.dataset.order
      }));
    });
    document.querySelectorAll('.delete-module-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm(`Delete module "${btn.dataset.title}" and all its topics?`)) return;
        try {
          await api.deleteModule(btn.dataset.id);
          toast.success('Module deleted.');
          loadModulesSection(roadmapId);
        } catch (e) { toast.error(e.message); }
      });
    });
    document.querySelectorAll('.add-topic-btn').forEach(btn => {
      btn.addEventListener('click', () => showTopicForm(btn.dataset.moduleId, btn.dataset.moduleTitle, roadmapId));
    });
    document.querySelectorAll('.edit-topic-btn').forEach(btn => {
      btn.addEventListener('click', () => showTopicForm(btn.dataset.moduleId, '', roadmapId, {
        id: btn.dataset.id,
        title: btn.dataset.title,
        slug: btn.dataset.slug,
        description: btn.dataset.desc,
        youtube_url: btn.dataset.url,
        order: btn.dataset.order,
      }));
    });
    document.querySelectorAll('.delete-topic-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm(`Delete topic "${btn.dataset.title}"?`)) return;
        try {
          await api.deleteTopic(btn.dataset.id);
          toast.success('Topic deleted.');
          loadModulesSection(roadmapId);
        } catch (e) { toast.error(e.message); }
      });
    });
  } catch (e) {
    sec.innerHTML = `<p style="color:#f43f5e;">Failed to load modules: ${e.message}</p>`;
  }
}

function showModuleForm(roadmapId, editData = null) {
  const isEdit = !!editData?.id;
  const html = `
    <form id="module-modal-form">
      <div class="form-group">
        <label class="form-label">Title *</label>
        <input type="text" id="mod-title" class="form-input" required value="${editData?.title || ''}">
      </div>
      <div class="form-group">
        <label class="form-label">Description</label>
        <textarea id="mod-desc" class="form-input" style="min-height:80px;">${editData?.description || ''}</textarea>
      </div>
      <div class="form-group">
        <label class="form-label">Order</label>
        <input type="number" id="mod-order" class="form-input" value="${editData?.order || 1}" min="1">
      </div>
    </form>
  `;
  const footer = `
    <button class="btn btn-secondary" onclick="document.getElementById('active-modal-container')?.remove()">Cancel</button>
    <button class="btn btn-primary" id="module-modal-save-btn">${isEdit ? 'Save Changes' : 'Create Module'}</button>
  `;
  modal.showCustom(isEdit ? 'Edit Module' : 'New Module', html, footer);

  document.getElementById('module-modal-save-btn')?.addEventListener('click', async () => {
    const btn = document.getElementById('module-modal-save-btn');
    btn.disabled = true;
    const payload = {
      title: document.getElementById('mod-title').value.trim(),
      description: document.getElementById('mod-desc').value.trim(),
      order: parseInt(document.getElementById('mod-order').value) || 1,
    };
    try {
      if (isEdit) {
        await api.updateModule(editData.id, payload);
        toast.success('Module updated.');
      } else {
        await api.createModule(roadmapId, payload);
        toast.success('Module created.');
      }
      modal.close();
      loadModulesSection(roadmapId);
    } catch (e) {
      toast.error(e.message || 'Save failed.');
      btn.disabled = false;
    }
  });
}

function showTopicForm(moduleId, moduleTitle, roadmapId, editData = null) {
  const isEdit = !!editData?.id;
  const html = `
    <form id="topic-modal-form">
      <div class="form-group">
        <label class="form-label">Title *</label>
        <input type="text" id="top-title" class="form-input" required value="${editData?.title || ''}">
      </div>
      <div class="form-group">
        <label class="form-label">Slug</label>
        <input type="text" id="top-slug" class="form-input" placeholder="auto-generated" value="${editData?.slug || ''}">
      </div>
      <div class="form-group">
        <label class="form-label">Description</label>
        <textarea id="top-desc" class="form-input" style="min-height:80px;">${editData?.description || ''}</textarea>
      </div>
      <div class="form-group">
        <label class="form-label">YouTube URL</label>
        <input type="url" id="top-url" class="form-input" placeholder="https://www.youtube.com/watch?v=..." value="${editData?.youtube_url || ''}">
        <p style="font-size:0.75rem;color:var(--text-muted);margin-top:4px;">Must be a valid YouTube video URL. Leave blank if not available.</p>
      </div>
      <div class="form-group">
        <label class="form-label">Order</label>
        <input type="number" id="top-order" class="form-input" value="${editData?.order || 1}" min="1">
      </div>
    </form>
  `;
  const footer = `
    <button class="btn btn-secondary" onclick="document.getElementById('active-modal-container')?.remove()">Cancel</button>
    <button class="btn btn-primary" id="topic-modal-save-btn">${isEdit ? 'Save Changes' : 'Create Topic'}</button>
  `;
  modal.showCustom(isEdit ? 'Edit Topic' : `New Topic ${moduleTitle ? `in ${moduleTitle}` : ''}`, html, footer);

  // Auto-slug from title if new
  if (!isEdit) {
    document.getElementById('top-title')?.addEventListener('input', (e) => {
      const s = e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      document.getElementById('top-slug').value = s;
    });
  }

  document.getElementById('topic-modal-save-btn')?.addEventListener('click', async () => {
    const btn = document.getElementById('topic-modal-save-btn');
    btn.disabled = true;
    const payload = {
      title: document.getElementById('top-title').value.trim(),
      slug: document.getElementById('top-slug').value.trim() || undefined,
      description: document.getElementById('top-desc').value.trim(),
      youtube_url: document.getElementById('top-url').value.trim() || '',
      order: parseInt(document.getElementById('top-order').value) || 1,
    };
    try {
      if (isEdit) {
        await api.updateTopic(editData.id, payload);
        toast.success('Topic updated.');
      } else {
        await api.createTopic(moduleId, payload);
        toast.success('Topic created.');
      }
      modal.close();
      loadModulesSection(roadmapId);
    } catch (e) {
      toast.error(e.message || 'Save failed.');
      btn.disabled = false;
    }
  });
}

// =============================================================================
// Admin Users
// =============================================================================
export async function renderAdminUsers() {
  const main = document.getElementById('app-main');
  main.innerHTML = `<div style="display:flex;justify-content:center;padding:60px 0;"><div class="pulse-glow" style="width:32px;height:32px;border-radius:50%;background:var(--primary);"></div></div>`;

  let users = [];
  try {
    const res = await api.getAdminUsers();
    users = res.data || [];
  } catch (e) {
    toast.error('Failed to load users.');
  }

  main.innerHTML = `
    <div>
      <div style="margin-bottom:24px;">
        <a href="#/admin" style="font-size:0.82rem;color:var(--text-muted);">&larr; Admin Panel</a>
        <h1 style="font-size:1.8rem;font-weight:800;margin-top:4px;">Users (${users.length})</h1>
      </div>

      <div class="card" style="padding:0;overflow:hidden;">
        <div style="padding:14px 20px;background:rgba(255,255,255,0.03);border-bottom:1px solid var(--border-subtle);display:grid;grid-template-columns:1fr auto auto auto;gap:12px;font-size:0.78rem;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px;align-items:center;">
          <span>User</span><span>Role</span><span>Joined</span><span>Actions</span>
        </div>
        ${users.map(u => `
          <div style="display:grid;grid-template-columns:1fr auto auto auto;gap:12px;padding:12px 20px;border-bottom:1px solid var(--border-subtle);align-items:center;">
            <div style="display:flex;align-items:center;gap:12px;">
              <img src="${u.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}" alt="${u.name}" style="width:36px;height:36px;border-radius:50%;object-fit:cover;flex-shrink:0;">
              <div>
                <p style="font-weight:600;font-size:0.88rem;">${u.name}</p>
                <p style="font-size:0.77rem;color:var(--text-secondary);">${u.email}</p>
              </div>
            </div>
            <span class="badge ${u.role === 'admin' ? 'badge-amber' : 'badge-indigo'}" style="font-size:0.7rem;">${u.role}</span>
            <span style="font-size:0.8rem;color:var(--text-secondary);">${u.created_at ? new Date(u.created_at).toLocaleDateString('en-US', {month:'short',day:'numeric',year:'numeric'}) : '-'}</span>
            ${u.id !== store.state.user?.id ? `
              <button class="btn btn-danger btn-sm admin-delete-user-btn" data-id="${u.id}" data-name="${u.name}" style="padding:4px 10px;">Delete</button>
            ` : `<span style="font-size:0.75rem;color:var(--text-muted);">You</span>`}
          </div>
        `).join('')}
      </div>
    </div>
  `;

  document.querySelectorAll('.admin-delete-user-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!confirm(`Delete user "${btn.dataset.name}"? This will remove all their progress too.`)) return;
      try {
        await api.deleteAdminUser(btn.dataset.id);
        toast.success(`User deleted.`);
        renderAdminUsers();
      } catch (e) { toast.error(e.message || 'Delete failed.'); }
    });
  });
}

function getIcon(name, color = 'currentColor') {
  const icons = {
    book: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/><path d="M6 6h10"/><path d="M6 10h10"/></svg>`,
    plus: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.5"><path d="M12 5v14"/><path d="M5 12h14"/></svg>`,
    users: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  };
  return icons[name] || '';
}
