/**
 * LifeOS AI - Roadmaps Listing Page
 */

import { api } from '../api.js';
import { store } from '../store.js';
import { toast } from '../components/toast.js';

const CATEGORIES = ['All', 'Backend Development', 'Web Development', 'AI & Machine Learning', 'Mobile', 'DevOps', 'General'];
const DIFFICULTIES = ['All', 'Beginner', 'Intermediate', 'Advanced'];
const DIFF_COLORS = { Beginner: 'emerald', Intermediate: 'amber', Advanced: 'rose' };

export async function renderRoadmapList() {
  const main = document.getElementById('app-main');

  main.innerHTML = `
    <div>
      <!-- Hero Banner -->
      <div style="text-align:center;padding:48px 0 40px;position:relative;">
        <span class="badge badge-indigo" style="margin-bottom:16px;font-size:0.8rem;">Learning Roadmaps</span>
        <h1 style="font-size:2.8rem;font-weight:900;background:var(--gradient-primary);-webkit-background-clip:text;-webkit-text-fill-color:transparent;margin-bottom:14px;line-height:1.15;">
          Your Guided Path to Mastery
        </h1>
        <p style="color:var(--text-secondary);font-size:1.1rem;max-width:600px;margin:0 auto 32px;">
          Structured learning roadmaps built by industry professionals. Track every topic, watch curated videos, and watch your skills grow.
        </p>
        <!-- Search Bar -->
        <div style="max-width:500px;margin:0 auto;position:relative;">
          <input type="text" id="roadmap-search-input" class="form-input" placeholder="Search roadmaps (Python, Web Dev, React...)" style="padding-left:44px;padding-right:16px;font-size:1rem;background:rgba(15,23,42,0.9);border:1px solid var(--border-card);">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" stroke-width="2" style="position:absolute;left:14px;top:50%;transform:translateY(-50%);">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
          </svg>
        </div>
      </div>
          <div style="margin-top:20px;text-align:center;">
          <button id="ai-roadmap-btn" class="btn btn-primary">
            Generate Roadmap with AI
          </button>
        </div>
      </div>

      <!-- Filters -->
      <div style="display:flex;align-items:center;gap:24px;margin-bottom:28px;flex-wrap:wrap;justify-content:center;">
        <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;">
          ${CATEGORIES.map(cat => `
            <button class="btn btn-secondary btn-sm category-filter-btn" data-category="${cat}" style="border-radius:var(--radius-full);">${cat}</button>
          `).join('')}
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;">
          ${DIFFICULTIES.map(diff => `
            <button class="btn btn-secondary btn-sm difficulty-filter-btn" data-difficulty="${diff}" style="border-radius:var(--radius-full);">${diff}</button>
          `).join('')}
        </div>
      </div>

      <!-- Admin shortcut -->
      ${store.state.isAdmin ? `
        <div style="margin-bottom:20px;text-align:right;">
          <a href="#/admin/roadmaps" class="btn btn-outline btn-sm">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14"/><path d="M5 12h14"/></svg>
            Create New Roadmap
          </a>
        </div>
      ` : ''}

      <!-- Roadmap Grid -->
      <div id="roadmaps-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:20px;">
        ${[1, 2, 3].map(() => `<div style="height:280px;background:var(--bg-glass-card);border-radius:16px;border:1px solid var(--border-card);"></div>`).join('')}
      </div>
    </div>
  `;

  // Set up active states for filter buttons
  let activeCategory = 'All';
  let activeDifficulty = 'All';

  function updateFilterButtons() {
    document.querySelectorAll('.category-filter-btn').forEach(btn => {
      const isActive = btn.dataset.category === activeCategory;
      btn.style.background = isActive ? 'rgba(99,102,241,0.2)' : '';
      btn.style.borderColor = isActive ? 'rgba(99,102,241,0.5)' : '';
      btn.style.color = isActive ? 'var(--primary-light)' : '';
    });
    document.querySelectorAll('.difficulty-filter-btn').forEach(btn => {
      const isActive = btn.dataset.difficulty === activeDifficulty;
      btn.style.background = isActive ? 'rgba(99,102,241,0.2)' : '';
      btn.style.borderColor = isActive ? 'rgba(99,102,241,0.5)' : '';
      btn.style.color = isActive ? 'var(--primary-light)' : '';
    });
  }

  async function loadRoadmaps(search = '', category = '', difficulty = '') {
    const grid = document.getElementById('roadmaps-grid');
    if (!grid) return;

    grid.innerHTML = `<div style="height:280px;background:var(--bg-glass-card);border-radius:16px;border:1px solid var(--border-card);"></div>`.repeat(3);

    try {
      const params = {};
      if (search) params.search = search;
      if (category && category !== 'All') params.category = category;
      if (difficulty && difficulty !== 'All') params.difficulty = difficulty;
      if (store.state.isAdmin) params.all = true;

      const res = await api.getRoadmaps(params);
      const roadmaps = res.data || [];

      if (roadmaps.length === 0) {
        grid.innerHTML = `
          <div class="card" style="text-align:center;padding:48px;grid-column:1/-1;">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" stroke-width="1.5" style="margin:0 auto 16px;display:block;"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/></svg>
            <h3 style="font-size:1.1rem;margin-bottom:8px;">No Roadmaps Found</h3>
            <p style="color:var(--text-secondary);">No roadmaps match your filters. ${store.state.isAdmin ? '<a href="#/admin/roadmaps" class="btn btn-primary btn-sm" style="margin-top:12px;display:inline-flex;">Create One</a>' : ''}</p>
          </div>
        `;
        return;
      }

      grid.innerHTML = roadmaps.map(rm => renderRoadmapCard(rm)).join('');
    } catch (e) {
      grid.innerHTML = `<div class="card" style="grid-column:1/-1;text-align:center;padding:32px;"><p style="color:var(--rose);">Failed to load roadmaps. Please refresh.</p></div>`;
    }
  }

  updateFilterButtons();
  await loadRoadmaps();

  // Search input debounce
  let searchTimeout;
  document.getElementById('roadmap-search-input')?.addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      loadRoadmaps(e.target.value, activeCategory, activeDifficulty);
    }, 350);
  });

  document.querySelectorAll('.category-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.category;
      updateFilterButtons();
      const search = document.getElementById('roadmap-search-input')?.value || '';
      loadRoadmaps(search, activeCategory, activeDifficulty);
    });
  });

  document.querySelectorAll('.difficulty-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeDifficulty = btn.dataset.difficulty;
      updateFilterButtons();
      const search = document.getElementById('roadmap-search-input')?.value || '';
      loadRoadmaps(search, activeCategory, activeDifficulty);
    });
  });
}

function renderRoadmapCard(rm) {
  const diffColor = DIFF_COLORS[rm.difficulty] || 'indigo';
  const isCompleted = rm.progress_percentage >= 100;
  const thumbnail = rm.thumbnail || 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&auto=format&fit=crop&q=80';

  return `
    <a href="#/roadmaps/${rm.slug}" style="display:block;">
      <div class="card card-interactive" style="padding:0;overflow:hidden;">
        <div style="height:160px;background:url('${thumbnail}') center/cover;position:relative;">
          <div style="position:absolute;inset:0;background:linear-gradient(to bottom,transparent 40%,rgba(9,13,22,0.85) 100%);"></div>
          <div style="position:absolute;top:12px;left:12px;display:flex;gap:6px;">
            ${!rm.published ? `<span class="badge badge-rose" style="font-size:0.7rem;">DRAFT</span>` : ''}
            <span class="badge badge-${diffColor}" style="font-size:0.7rem;">${rm.difficulty}</span>
          </div>
          ${rm.user_enrolled ? `
            <div style="position:absolute;bottom:12px;right:12px;">
              <span style="font-size:0.75rem;font-weight:700;color:${isCompleted ? '#34d399' : 'var(--primary-light)'};">
                ${isCompleted ? '✓ Completed' : `${rm.progress_percentage}%`}
              </span>
            </div>
          ` : ''}
        </div>
        <div style="padding:18px 20px;">
          <div style="margin-bottom:8px;">
            <span style="font-size:0.75rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px;font-weight:600;">${rm.category}</span>
          </div>
          <h3 style="font-size:1.05rem;font-weight:700;margin-bottom:8px;line-height:1.35;">${rm.title}</h3>
          <p style="font-size:0.83rem;color:var(--text-secondary);margin-bottom:14px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${rm.description}</p>
          
          <div style="display:flex;align-items:center;justify-content:space-between;font-size:0.8rem;color:var(--text-muted);">
            <span>${rm.total_modules || 0} modules · ${rm.total_topics || 0} topics</span>
            ${rm.user_enrolled ? `
              <div style="display:flex;align-items:center;gap:6px;">
                <div class="progress-bar-bg" style="width:60px;height:5px;">
                  <div class="progress-bar-fill ${isCompleted ? 'complete' : ''}" style="width:${rm.progress_percentage || 0}%;"></div>
                </div>
                <span style="font-weight:600;color:${isCompleted ? '#34d399' : 'var(--primary-light)'};">${rm.progress_percentage || 0}%</span>
              </div>
            ` : `<span class="badge badge-indigo" style="font-size:0.7rem;">Start Learning</span>`}
          </div>
        </div>
        document.addEventListener('click', (e) => {
  if (e.target.id === 'ai-roadmap-btn') {
    const goal = prompt('What do you want to learn?');
    if (!goal) return;

    const level = prompt('What is your current level? (Beginner / Intermediate / Advanced)');
    if (!level) return;

    const hours = prompt('How many hours can you study per week?');
    if (!hours) return;

    generateAIRoadmap(goal, level, hours);
  }
});


async function generateAIRoadmap(goal, level, hours) {
  try {
    const result = await api.generateRoadmap(
      goal,
      level,
      Number(hours)
    );

    console.log('AI Roadmap:', result);

    alert('AI Roadmap generated successfully! Check the console.');

  } catch (error) {
    console.error(error);
    alert('Failed to generate roadmap.');
  }
} 
      </div>
    </a>
  `;
}
