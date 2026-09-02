/**
 * LifeOS AI - Progress Page
 */

import { api } from '../api.js';
import { toast } from '../components/toast.js';

const DIFF_COLORS = { Beginner: 'emerald', Intermediate: 'amber', Advanced: 'rose' };

export async function renderProgress() {
  const main = document.getElementById('app-main');
  main.innerHTML = `<div style="display:flex;justify-content:center;padding:80px 0;"><div class="pulse-glow" style="width:36px;height:36px;border-radius:50%;background:var(--primary);"></div></div>`;

  let stats;
  try {
    const res = await api.getUserProgress();
    stats = res.data;
  } catch (e) {
    toast.error('Failed to load progress data.');
    main.innerHTML = `<div class="card" style="text-align:center;padding:48px;"><p style="color:#f43f5e;">Error loading progress.</p></div>`;
    return;
  }

  main.innerHTML = `
    <div>
      <div style="margin-bottom:28px;">
        <h1 style="font-size:2rem;font-weight:800;margin-bottom:6px;">Learning Progress</h1>
        <p style="color:var(--text-secondary);">Track your advancement across all learning roadmaps.</p>
      </div>

      <!-- Overview Stats -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:16px;margin-bottom:32px;">
        <div class="card" style="text-align:center;padding:20px;">
          <div style="font-size:2.5rem;font-weight:900;color:var(--primary-light);margin-bottom:4px;">${stats.overall_progress_percentage}%</div>
          <p style="font-size:0.85rem;color:var(--text-secondary);">Overall Completion</p>
          <div class="progress-bar-bg" style="margin-top:10px;">
            <div class="progress-bar-fill ${stats.overall_progress_percentage >= 100 ? 'complete' : ''}" style="width:${stats.overall_progress_percentage}%;"></div>
          </div>
        </div>
        <div class="card" style="text-align:center;padding:20px;">
          <div style="font-size:2.5rem;font-weight:900;color:#10b981;margin-bottom:4px;">${stats.completed_topics_count}</div>
          <p style="font-size:0.85rem;color:var(--text-secondary);">Topics Completed</p>
        </div>
        <div class="card" style="text-align:center;padding:20px;">
          <div style="font-size:2.5rem;font-weight:900;color:#8b5cf6;margin-bottom:4px;">${stats.active_roadmaps_count}</div>
          <p style="font-size:0.85rem;color:var(--text-secondary);">Active Roadmaps</p>
        </div>
        <div class="card" style="text-align:center;padding:20px;">
          <div style="font-size:2.5rem;font-weight:900;color:#06b6d4;margin-bottom:4px;">${stats.total_platform_topics}</div>
          <p style="font-size:0.85rem;color:var(--text-secondary);">Platform Topics</p>
        </div>
      </div>

      <!-- Roadmap Breakdown -->
      <div style="margin-bottom:28px;">
        <h2 style="font-size:1.2rem;font-weight:700;margin-bottom:16px;">Roadmap Breakdown</h2>
        ${stats.active_roadmaps && stats.active_roadmaps.length > 0
          ? stats.active_roadmaps.map(rm => {
              const diffColor = DIFF_COLORS[rm.difficulty] || 'indigo';
              const isComplete = rm.progress_percentage >= 100;
              const barWidth = `${rm.progress_percentage}%`;
              return `
                <div class="card" style="margin-bottom:16px;padding:20px 24px;">
                  <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
                    <div>
                      <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
                        <a href="#/roadmaps/${rm.slug}" style="font-size:1rem;font-weight:700;">${rm.title}</a>
                        <span class="badge badge-${diffColor}">${rm.difficulty}</span>
                        ${isComplete ? `<span class="badge badge-emerald">Complete</span>` : ''}
                      </div>
                      <p style="font-size:0.8rem;color:var(--text-muted);">Last accessed ${formatDate(rm.last_accessed_at)}</p>
                    </div>
                    <div style="text-align:right;">
                      <span style="font-size:1.6rem;font-weight:900;color:${isComplete ? '#10b981' : 'var(--primary-light)'};">${rm.progress_percentage}%</span>
                      <p style="font-size:0.78rem;color:var(--text-secondary);">${rm.completed_topics} / ${rm.total_topics} topics</p>
                    </div>
                  </div>
                  <div class="progress-bar-bg" style="height:8px;">
                    <div class="progress-bar-fill ${isComplete ? 'complete' : ''}" style="width:${barWidth};"></div>
                  </div>
                  <div style="margin-top:12px;">
                    <a href="#/roadmaps/${rm.slug}" class="btn btn-secondary btn-sm">
                      ${isComplete ? 'Review Roadmap' : 'Continue Learning'}
                    </a>
                  </div>
                </div>
              `;
            }).join('')
          : `<div class="card" style="text-align:center;padding:48px;"><p style="color:var(--text-secondary);margin-bottom:16px;">You haven't started any roadmaps yet.</p><a href="#/roadmaps" class="btn btn-primary">Explore Roadmaps</a></div>`
        }
      </div>

      <!-- Recent Completions -->
      ${stats.recent_completions && stats.recent_completions.length > 0 ? `
        <div>
          <h2 style="font-size:1.2rem;font-weight:700;margin-bottom:16px;">Recent Completions</h2>
          <div class="card" style="padding:0;overflow:hidden;">
            ${stats.recent_completions.map((item, i) => `
              <div style="display:flex;align-items:center;gap:14px;padding:14px 20px;${i > 0 ? 'border-top:1px solid var(--border-subtle);' : ''}">
                <div style="width:32px;height:32px;border-radius:50%;background:rgba(16,185,129,0.15);border:1px solid rgba(16,185,129,0.3);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="3"><path d="M20 6 9 17l-5-5"/></svg>
                </div>
                <div style="flex:1;min-width:0;">
                  <p style="font-size:0.88rem;font-weight:600;">${item.title}</p>
                  <p style="font-size:0.78rem;color:var(--text-secondary);">${item.roadmap_title} › ${item.module_title}</p>
                </div>
                <time style="font-size:0.75rem;color:var(--text-muted);flex-shrink:0;">${formatDate(item.completed_at)}</time>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    </div>
  `;
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
