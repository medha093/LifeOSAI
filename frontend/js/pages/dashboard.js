/**
 * LifeOS AI - Dashboard Page
 */

import { api } from '../api.js';
import { store } from '../store.js';
import { router } from '../router.js';
import { toast } from '../components/toast.js';

export async function renderDashboard() {
  const main = document.getElementById('app-main');
  const { user } = store.state;

  // Show skeleton while loading
  main.innerHTML = `
    <div style="animation: pulse 2s infinite;">
      <div style="height:32px;background:var(--bg-glass-card);border-radius:8px;margin-bottom:12px;max-width:280px;"></div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:32px;">
        ${[1,2,3,4].map(() => `<div style="height:100px;background:var(--bg-glass-card);border-radius:16px;border:1px solid var(--border-card);"></div>`).join('')}
      </div>
      <div style="height:300px;background:var(--bg-glass-card);border-radius:16px;border:1px solid var(--border-card);"></div>
    </div>
  `;

  let stats;
  try {
    const res = await api.getUserProgress();
    stats = res.data;
  } catch (e) {
    toast.error('Failed to load dashboard statistics.');
    stats = {
      overall_progress_percentage: 0,
      total_platform_topics: 0,
      completed_topics_count: 0,
      active_roadmaps_count: 0,
      active_roadmaps: [],
      recent_completions: []
    };
  }

  const nextRoadmap = stats.active_roadmaps && stats.active_roadmaps.length > 0
    ? stats.active_roadmaps.find(r => r.progress_percentage < 100) || null
    : null;

  const difficultyColors = { Beginner: 'emerald', Intermediate: 'amber', Advanced: 'rose' };

  main.innerHTML = `
    <div>
      <!-- Welcome header -->
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:28px;flex-wrap:wrap;gap:16px;">
        <div>
          <p style="color:var(--text-secondary);font-size:0.9rem;margin-bottom:4px;">
            ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
          <h1 style="font-size:2rem;font-weight:800;background:var(--gradient-primary);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">
            Welcome back, ${user?.name?.split(' ')[0] || 'Learner'} 👋
          </h1>
        </div>
        <a href="#/roadmaps" class="btn btn-primary">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14"/><path d="M5 12h14"/></svg>
          Explore Roadmaps
        </a>
      </div>

      <!-- Stats Grid -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-bottom:32px;">
        ${renderStatCard('Overall Progress', `${stats.overall_progress_percentage}%`, 'graph rising', '#6366f1', `
          <div class="progress-bar-bg" style="margin-top:8px;">
            <div class="progress-bar-fill ${stats.overall_progress_percentage >= 100 ? 'complete' : ''}" style="width:${stats.overall_progress_percentage}%;"></div>
          </div>
        `)}
        ${renderStatCard('Active Roadmaps', stats.active_roadmaps_count, 'map-pin', '#8b5cf6')}
        ${renderStatCard('Topics Completed', stats.completed_topics_count, 'check-circle', '#10b981')}
        ${renderStatCard('Platform Topics', stats.total_platform_topics, 'layers', '#06b6d4')}
      </div>

      <!-- Continue Learning Banner -->
      ${nextRoadmap ? `
        <div class="card" style="margin-bottom:28px;background:linear-gradient(135deg,rgba(99,102,241,0.15),rgba(139,92,246,0.1));border-color:rgba(99,102,241,0.3);padding:20px 24px;">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;">
            <div>
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
                <div style="width:8px;height:8px;border-radius:50%;background:#6366f1;box-shadow:0 0 8px rgba(99,102,241,0.6);"></div>
                <span style="font-size:0.8rem;font-weight:600;color:var(--primary-light);text-transform:uppercase;letter-spacing:0.5px;">Continue Learning</span>
              </div>
              <h3 style="font-size:1.2rem;font-weight:700;margin-bottom:4px;">${nextRoadmap.title}</h3>
              <div style="display:flex;align-items:center;gap:16px;">
                <span style="color:var(--text-secondary);font-size:0.88rem;">${nextRoadmap.completed_topics} / ${nextRoadmap.total_topics} topics completed</span>
                <span style="font-weight:700;color:var(--primary-light);">${nextRoadmap.progress_percentage}%</span>
              </div>
              <div class="progress-bar-bg" style="margin-top:8px;max-width:300px;">
                <div class="progress-bar-fill" style="width:${nextRoadmap.progress_percentage}%;"></div>
              </div>
            </div>
            <a href="#/roadmaps/${nextRoadmap.slug}" class="btn btn-primary">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="5 3 19 12 5 21 5 3"/></svg>
              Continue Learning
            </a>
          </div>
        </div>
      ` : `
        <div class="card" style="margin-bottom:28px;text-align:center;padding:32px;border-style:dashed;">
          <p style="color:var(--text-secondary);margin-bottom:16px;">You haven't started any roadmap yet.</p>
          <a href="#/roadmaps" class="btn btn-primary">Browse Learning Roadmaps</a>
        </div>
      `}

      <!-- Active Roadmaps -->
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;align-items:start;" class="grid-2">
        <div>
          <h2 style="font-size:1.15rem;font-weight:700;margin-bottom:16px;display:flex;align-items:center;gap:8px;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--primary-light)" stroke-width="2"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/></svg>
            Active Roadmaps
          </h2>

          ${stats.active_roadmaps && stats.active_roadmaps.length > 0
            ? stats.active_roadmaps.map(rm => `
              <a href="#/roadmaps/${rm.slug}" style="display:block;margin-bottom:12px;">
                <div class="card card-interactive" style="padding:16px 20px;">
                  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
                    <h4 style="font-size:0.95rem;font-weight:600;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${rm.title}</h4>
                    <span class="badge badge-${difficultyColors[rm.difficulty] || 'indigo'}" style="margin-left:8px;">${rm.difficulty}</span>
                  </div>
                  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
                    <span style="font-size:0.8rem;color:var(--text-secondary);">${rm.completed_topics} / ${rm.total_topics} topics</span>
                    <span style="font-size:0.85rem;font-weight:700;color:${rm.progress_percentage >= 100 ? '#10b981' : 'var(--primary-light)'};">${rm.progress_percentage}%</span>
                  </div>
                  <div class="progress-bar-bg">
                    <div class="progress-bar-fill ${rm.progress_percentage >= 100 ? 'complete' : ''}" style="width:${rm.progress_percentage}%;"></div>
                  </div>
                </div>
              </a>
            `).join('')
            : `<div class="card" style="text-align:center;padding:24px;"><p style="color:var(--text-secondary);">No active roadmaps yet.</p></div>`
          }
        </div>

        <!-- Recent Completions -->
        <div>
          <h2 style="font-size:1.15rem;font-weight:700;margin-bottom:16px;display:flex;align-items:center;gap:8px;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2"><path d="M20 6 9 17l-5-5"/></svg>
            Recently Completed
          </h2>

          ${stats.recent_completions && stats.recent_completions.length > 0
            ? stats.recent_completions.slice(0, 8).map(item => `
              <div class="card" style="padding:12px 16px;margin-bottom:10px;display:flex;align-items:center;gap:12px;">
                <div style="width:28px;height:28px;border-radius:50%;background:rgba(16,185,129,0.15);border:1px solid rgba(16,185,129,0.3);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="3"><path d="M20 6 9 17l-5-5"/></svg>
                </div>
                <div style="flex:1;min-width:0;">
                  <p style="font-size:0.875rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${item.title}</p>
                  <p style="font-size:0.75rem;color:var(--text-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${item.roadmap_title}</p>
                </div>
                <time style="font-size:0.72rem;color:var(--text-muted);flex-shrink:0;">
                  ${formatRelativeTime(item.completed_at)}
                </time>
              </div>
            `).join('')
            : `<div class="card" style="text-align:center;padding:24px;"><p style="color:var(--text-secondary);">No topics completed yet. Start learning!</p></div>`
          }
        </div>
      </div>
    </div>
  `;
}

function renderStatCard(label, value, iconName, color, extra = '') {
  const icons = {
    'graph rising': `<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>`,
    'map-pin': `<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>`,
    'check-circle': `<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>`,
    'layers': `<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>`,
  };

  return `
    <div class="card">
      <div style="display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:12px;">
        <div style="width:38px;height:38px;border-radius:10px;background:${color}22;border:1px solid ${color}44;display:flex;align-items:center;justify-content:center;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2">${icons[iconName] || ''}</svg>
        </div>
      </div>
      <p style="font-size:2rem;font-weight:800;color:${color};margin-bottom:4px;">${value}</p>
      <p style="font-size:0.85rem;color:var(--text-secondary);font-weight:500;">${label}</p>
      ${extra}
    </div>
  `;
}

function formatRelativeTime(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const now = new Date();
  const diff = Math.floor((now - date) / 1000);

  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}
