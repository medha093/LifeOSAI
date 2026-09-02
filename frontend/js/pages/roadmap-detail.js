/**
 * LifeOS AI - Roadmap Detail Page
 * Expandable modules, topic checklist, progress bar, video player, next topic
 */

import { api } from '../api.js';
import { store } from '../store.js';
import { router } from '../router.js';
import { toast } from '../components/toast.js';
import { modal } from '../components/modal.js';

const DIFF_COLORS = { Beginner: 'emerald', Intermediate: 'amber', Advanced: 'rose' };

export async function renderRoadmapDetail({ slug }) {
  const main = document.getElementById('app-main');
  main.innerHTML = `<div style="display:flex;justify-content:center;padding:80px 0;"><div class="pulse-glow" style="width:36px;height:36px;border-radius:50%;background:var(--primary);"></div></div>`;

  let roadmap;
  try {
    const res = await api.getRoadmapBySlug(slug);
    roadmap = res.data;
  } catch (e) {
    main.innerHTML = `
      <div class="card" style="text-align:center;padding:48px;max-width:500px;margin:40px auto;">
        <h3 style="color:#f43f5e;margin-bottom:12px;">Roadmap Not Found</h3>
        <p style="color:var(--text-secondary);margin-bottom:20px;">${e.message}</p>
        <a href="#/roadmaps" class="btn btn-primary">Browse Roadmaps</a>
      </div>
    `;
    return;
  }

  const isAuth = store.state.isAuthenticated;
  const isAdmin = store.state.isAdmin;
  const diffColor = DIFF_COLORS[roadmap.difficulty] || 'indigo';
  const thumbnail = roadmap.thumbnail || 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1200&auto=format&fit=crop';

  function renderProgressHeader() {
    const pct = roadmap.progress_percentage || 0;
    const isComplete = pct >= 100;
    return `
      <div class="card" style="padding:20px 24px;margin-bottom:8px;background:linear-gradient(135deg,rgba(99,102,241,0.12),rgba(139,92,246,0.08));border-color:rgba(99,102,241,0.25);">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
          <div>
            <p style="font-size:0.8rem;color:var(--text-muted);margin-bottom:4px;font-weight:600;text-transform:uppercase;">Your Progress</p>
            <div style="display:flex;align-items:baseline;gap:8px;">
              <span id="rm-progress-pct" style="font-size:2rem;font-weight:900;color:${isComplete ? '#10b981' : 'var(--primary-light)'};">${pct}%</span>
              <span id="rm-progress-count" style="font-size:0.9rem;color:var(--text-secondary);">${roadmap.completed_topics || 0} / ${roadmap.total_topics || 0} topics</span>
            </div>
            <div class="progress-bar-bg" id="rm-main-progress-bar" style="margin-top:8px;max-width:320px;height:6px;">
              <div class="progress-bar-fill ${isComplete ? 'complete' : ''}" id="rm-main-progress-fill" style="width:${pct}%;"></div>
            </div>
          </div>
          ${roadmap.next_incomplete_topic && isAuth ? `
            <a href="#/roadmaps/${slug}/topics/${roadmap.next_incomplete_topic.slug}" class="btn btn-primary">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="5 3 19 12 5 21 5 3"/></svg>
              ${pct > 0 ? 'Continue Learning' : 'Start Learning'}
            </a>
          ` : (isComplete ? `<span class="badge badge-emerald" style="font-size:0.85rem;padding:8px 16px;">Roadmap Complete!</span>` : '')}
        </div>
      </div>
    `;
  }

  main.innerHTML = `
    <!-- Hero Banner -->
    <div style="height:220px;background:url('${thumbnail}') center/cover;border-radius:var(--radius-xl);position:relative;overflow:hidden;margin-bottom:24px;">
      <div style="position:absolute;inset:0;background:linear-gradient(to right,rgba(9,13,22,0.9) 40%,rgba(9,13,22,0.3));"></div>
      <div style="position:absolute;inset:0;padding:32px 36px;display:flex;flex-direction:column;justify-content:flex-end;">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">
          <span class="badge badge-${diffColor}">${roadmap.difficulty}</span>
          <span style="font-size:0.8rem;color:rgba(255,255,255,0.7);">${roadmap.category}</span>
          ${!roadmap.published ? `<span class="badge badge-rose">Draft</span>` : ''}
        </div>
        <h1 style="font-size:2rem;font-weight:900;color:#fff;margin-bottom:8px;text-shadow:0 2px 12px rgba(0,0,0,0.5);">${roadmap.title}</h1>
        <p style="font-size:0.9rem;color:rgba(255,255,255,0.7);max-width:600px;">${roadmap.description}</p>
        <div style="margin-top:14px;display:flex;gap:16px;align-items:center;">
          <span style="font-size:0.82rem;color:rgba(255,255,255,0.6);">
            ${roadmap.total_modules || 0} modules &bull; ${roadmap.total_topics || 0} topics
          </span>
          ${isAdmin ? `<a href="#/admin/roadmaps/${roadmap.id}/edit" class="btn btn-secondary btn-sm">Edit Roadmap</a>` : ''}
        </div>
      </div>
    </div>

    <!-- Progress header (auth only) -->
    ${isAuth ? renderProgressHeader() : `
      <div class="card" style="text-align:center;padding:20px;margin-bottom:24px;background:rgba(99,102,241,0.07);border-color:rgba(99,102,241,0.2);">
        <p style="color:var(--text-secondary);margin-bottom:12px;">
          <a href="#/login" style="color:var(--primary-light);font-weight:600;">Sign in</a> to track your progress and mark topics as completed.
        </p>
      </div>
    `}

    <!-- Modules Accordion -->
    <div id="modules-accordion">
      ${(roadmap.modules || []).map((mod, idx) => renderModuleAccordion(mod, idx, roadmap, slug)).join('')}
    </div>
  `;

  // Expand first module with incomplete topics by default
  const firstIncomplete = (roadmap.modules || []).findIndex(mod =>
    mod.topics.some(t => !t.completed)
  );
  const expandIdx = firstIncomplete >= 0 ? firstIncomplete : 0;
  toggleModule(expandIdx);

  // Bind module toggle clicks
  document.querySelectorAll('.module-toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.idx);
      toggleModule(idx);
    });
  });

  // Bind topic check buttons
  document.querySelectorAll('.topic-check-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!isAuth) {
        toast.info('Please sign in to track your progress.');
        router.navigate('/login');
        return;
      }

      const topicId = parseInt(btn.dataset.topicId);
      const isCompleted = btn.classList.contains('completed');

      // Optimistic update
      btn.classList.toggle('completed', !isCompleted);
      btn.innerHTML = !isCompleted
        ? `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6 9 17l-5-5"/></svg>`
        : '';
      updateLocalProgress(topicId, !isCompleted, roadmap);

      try {
        const res = isCompleted
          ? await api.uncompleteTopic(topicId)
          : await api.completeTopic(topicId);

        if (res.data) {
          updateProgressBar(res.data.roadmap_stats);
          if (!isCompleted) {
            toast.success('Topic completed!');
          }
        }
      } catch (err) {
        // Revert optimistic update
        btn.classList.toggle('completed', isCompleted);
        btn.innerHTML = isCompleted
          ? `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6 9 17l-5-5"/></svg>`
          : '';
        toast.error(err.message || 'Failed to update progress.');
      }
    });
  });

  // Bind Watch Video buttons
  document.querySelectorAll('.watch-video-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const youtubeUrl = btn.dataset.url;
      const title = btn.dataset.title;
      modal.showVideo(title, youtubeUrl);
    });
  });
}

function renderModuleAccordion(mod, idx, roadmap, slug) {
  const pct = mod.progress_percentage || 0;
  const isComplete = pct >= 100;

  return `
    <div class="card" style="margin-bottom:12px;padding:0;overflow:hidden;" id="module-card-${idx}">
      <!-- Module Header (clickable) -->
      <button class="module-toggle-btn" data-idx="${idx}" style="width:100%;background:none;border:none;cursor:pointer;padding:18px 22px;display:flex;align-items:center;gap:14px;text-align:left;">
        <div style="width:36px;height:36px;border-radius:10px;background:${isComplete ? 'rgba(16,185,129,0.15)' : 'rgba(99,102,241,0.15)'};border:1px solid ${isComplete ? 'rgba(16,185,129,0.3)' : 'rgba(99,102,241,0.25)'};display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:0.85rem;font-weight:800;color:${isComplete ? '#34d399' : 'var(--primary-light)'};">
          ${isComplete ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6 9 17l-5-5"/></svg>` : (idx + 1)}
        </div>
        <div style="flex:1;min-width:0;">
          <h3 style="font-size:1rem;font-weight:700;color:var(--text-main);margin-bottom:4px;">${mod.title}</h3>
          <div style="display:flex;align-items:center;gap:12px;">
            <span style="font-size:0.78rem;color:var(--text-muted);">${mod.total_topics} topics</span>
            <div class="progress-bar-bg" id="module-progress-bar-${idx}" style="width:80px;height:4px;">
              <div class="progress-bar-fill ${isComplete ? 'complete' : ''}" id="module-progress-fill-${idx}" style="width:${pct}%;"></div>
            </div>
            <span id="module-progress-pct-${idx}" style="font-size:0.78rem;font-weight:700;color:${isComplete ? '#34d399' : 'var(--primary-light)'};">${pct}%</span>
          </div>
        </div>
        <div class="module-chevron" id="chevron-${idx}" style="transition:transform 0.3s ease;color:var(--text-muted);">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m6 9 6 6 6-6"/></svg>
        </div>
      </button>

      <!-- Module Body (topics) -->
      <div class="module-body" id="module-body-${idx}" style="display:none;border-top:1px solid var(--border-subtle);">
        ${mod.description ? `<p style="padding:12px 22px 0;font-size:0.85rem;color:var(--text-secondary);">${mod.description}</p>` : ''}
        <div style="padding:8px 0 8px;">
          ${(mod.topics || []).map((topic, tIdx) => renderTopicRow(topic, tIdx, mod, roadmap, slug)).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderTopicRow(topic, tIdx, mod, roadmap, slug) {
  const isCompleted = topic.completed;
  const hasVideo = topic.youtube_url && topic.youtube_url.trim();

  return `
    <div class="topic-row" id="topic-row-${topic.id}" style="display:flex;align-items:center;gap:14px;padding:12px 22px;transition:background 0.15s ease;${isCompleted ? 'opacity:0.75;' : ''}">
      <button class="topic-check-btn ${isCompleted ? 'completed' : ''}" data-topic-id="${topic.id}" title="${isCompleted ? 'Mark incomplete' : 'Mark complete'}">
        ${isCompleted ? `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6 9 17l-5-5"/></svg>` : ''}
      </button>

      <a href="#/roadmaps/${slug}/topics/${topic.slug}" style="flex:1;min-width:0;text-decoration:none;">
        <p class="topic-title-text" style="font-size:0.9rem;font-weight:600;color:${isCompleted ? 'var(--text-muted)' : 'var(--text-main)'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;${isCompleted ? 'text-decoration:line-through;' : ''}">${topic.title}</p>
        ${topic.description ? `<p style="font-size:0.78rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${topic.description}</p>` : ''}
      </a>

      ${hasVideo ? `
        <button class="btn btn-secondary btn-sm watch-video-btn" data-url="${topic.youtube_url}" data-title="${topic.title}" style="flex-shrink:0;gap:6px;font-size:0.78rem;border-color:rgba(244,63,94,0.3);color:#fda4af;">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
          Watch
        </button>
      ` : ''}
    </div>
  `;
}

function toggleModule(idx) {
  const body = document.getElementById(`module-body-${idx}`);
  const chevron = document.getElementById(`chevron-${idx}`);
  if (!body) return;

  const isOpen = body.style.display !== 'none';
  body.style.display = isOpen ? 'none' : 'block';
  if (chevron) chevron.style.transform = isOpen ? 'rotate(0deg)' : 'rotate(180deg)';
}

function updateLocalProgress(topicId, newCompleted, roadmap) {
  // find the topic row and update styling
  const row = document.getElementById(`topic-row-${topicId}`);
  if (row) {
    const titleEl = row.querySelector('.topic-title-text');
    if (titleEl) {
      titleEl.style.color = newCompleted ? 'var(--text-muted)' : 'var(--text-main)';
      titleEl.style.textDecoration = newCompleted ? 'line-through' : 'none';
    }
    row.style.opacity = newCompleted ? '0.75' : '1';
  }
}

function updateProgressBar(stats) {
  if (!stats) return;
  const pct = stats.progress_percentage || 0;
  const pctEl = document.getElementById('rm-progress-pct');
  const countEl = document.getElementById('rm-progress-count');
  const fill = document.getElementById('rm-main-progress-fill');

  if (pctEl) pctEl.textContent = `${pct}%`;
  if (countEl) countEl.textContent = `${stats.completed_topics} / ${stats.total_topics} topics`;
  if (fill) {
    fill.style.width = `${pct}%`;
    if (pct >= 100) fill.classList.add('complete');
    else fill.classList.remove('complete');
  }
}

export async function renderTopicDetail({ slug, topicSlug }) {
  const main = document.getElementById('app-main');
  main.innerHTML = `<div style="display:flex;justify-content:center;padding:80px 0;"><div class="pulse-glow" style="width:36px;height:36px;border-radius:50%;background:var(--primary);"></div></div>`;

  let roadmap;
  try {
    const res = await api.getRoadmapBySlug(slug);
    roadmap = res.data;
  } catch (e) {
    main.innerHTML = `<div class="card" style="text-align:center;padding:48px;max-width:500px;margin:40px auto;"><h3 style="color:#f43f5e;">Not Found</h3><p style="color:var(--text-secondary);margin:12px 0;">Could not load roadmap.</p><a href="#/roadmaps" class="btn btn-primary">Browse Roadmaps</a></div>`;
    return;
  }

  // Find current topic
  let topic = null;
  let currentModule = null;
  let topicList = [];
  for (const mod of roadmap.modules || []) {
    for (const t of mod.topics || []) {
      topicList.push({ ...t, module_title: mod.title, module_id: mod.id });
      if (t.slug === topicSlug) {
        topic = t;
        currentModule = mod;
      }
    }
  }

  if (!topic) {
    main.innerHTML = `<div class="card" style="text-align:center;padding:48px;max-width:500px;margin:40px auto;"><h3 style="color:#f43f5e;">Topic Not Found</h3><a href="#/roadmaps/${slug}" class="btn btn-primary">Back to Roadmap</a></div>`;
    return;
  }

  const currentIdx = topicList.findIndex(t => t.slug === topicSlug);
  const nextTopic = topicList.slice(currentIdx + 1).find(t => !t.completed) || topicList[currentIdx + 1] || null;
  const prevTopic = topicList[currentIdx - 1] || null;
  const isAuth = store.state.isAuthenticated;
  const hasVideo = topic.youtube_url && topic.youtube_url.trim();

  let embedUrl = '';
  if (hasVideo) {
    const match = topic.youtube_url.match(/(?:youtu\.be\/|v=)([^&\n?#]+)/);
    if (match) embedUrl = `https://www.youtube-nocookie.com/embed/${match[1]}?rel=0`;
  }

  main.innerHTML = `
    <!-- Breadcrumb -->
    <div style="display:flex;align-items:center;gap:8px;font-size:0.82rem;color:var(--text-muted);margin-bottom:20px;flex-wrap:wrap;">
      <a href="#/roadmaps" style="color:var(--text-muted);">Roadmaps</a>
      <span>›</span>
      <a href="#/roadmaps/${slug}" style="color:var(--text-secondary);">${roadmap.title}</a>
      <span>›</span>
      <span style="color:var(--text-main);">${topic.title}</span>
    </div>

    <div style="display:grid;grid-template-columns:1fr 320px;gap:24px;align-items:start;">
      <!-- Main Content -->
      <div>
        <div class="card" style="padding:28px;">
          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:20px;flex-wrap:wrap;">
            <div>
              <p style="font-size:0.78rem;color:var(--text-muted);margin-bottom:6px;font-weight:600;">${currentModule?.title || ''}</p>
              <h1 style="font-size:1.6rem;font-weight:800;">${topic.title}</h1>
            </div>
            ${isAuth ? `
              <button id="topic-complete-btn" class="btn ${topic.completed ? 'btn-success' : 'btn-outline'}" style="flex-shrink:0;">
                ${topic.completed
                  ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6 9 17l-5-5"/></svg> Completed`
                  : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/></svg> Mark Complete`
                }
              </button>
            ` : ''}
          </div>

          ${topic.description ? `<p style="color:var(--text-secondary);font-size:0.95rem;line-height:1.7;margin-bottom:24px;">${topic.description}</p>` : ''}

          ${hasVideo ? `
            <div style="margin-bottom:20px;">
              <div class="video-responsive-wrap" style="border-radius:var(--radius-lg);overflow:hidden;">
                <iframe 
                  src="${embedUrl}" 
                  title="${topic.title}" 
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                  allowfullscreen
                ></iframe>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;margin-top:10px;">
                <span style="font-size:0.8rem;color:var(--text-muted);">Secure embedded player</span>
                <a href="${topic.youtube_url}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm" style="font-size:0.78rem;border-color:rgba(244,63,94,0.3);color:#fda4af;">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                  Open in YouTube
                </a>
              </div>
            </div>
          ` : `
            <div class="card" style="text-align:center;padding:24px;background:rgba(255,255,255,0.03);border-style:dashed;">
              <p style="color:var(--text-muted);">No video resource has been added for this topic yet.</p>
            </div>
          `}

          <!-- Navigation -->
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:24px;padding-top:20px;border-top:1px solid var(--border-subtle);gap:12px;flex-wrap:wrap;">
            ${prevTopic ? `
              <a href="#/roadmaps/${slug}/topics/${prevTopic.slug}" class="btn btn-secondary btn-sm">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m15 18-6-6 6-6"/></svg>
                Previous: ${prevTopic.title}
              </a>
            ` : `<div></div>`}
            ${nextTopic ? `
              <a href="#/roadmaps/${slug}/topics/${nextTopic.slug}" class="btn btn-primary btn-sm">
                Next: ${nextTopic.title}
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m9 18 6-6-6-6"/></svg>
              </a>
            ` : `<a href="#/roadmaps/${slug}" class="btn btn-success btn-sm">Back to Roadmap</a>`}
          </div>
        </div>
      </div>

      <!-- Sidebar: Topics list -->
      <div>
        <div class="card" style="padding:0;max-height:75vh;overflow-y:auto;">
          <div style="padding:16px 18px;border-bottom:1px solid var(--border-subtle);position:sticky;top:0;background:var(--bg-secondary);">
            <h3 style="font-size:0.9rem;font-weight:700;margin-bottom:4px;">Roadmap Topics</h3>
            <div class="progress-bar-bg" style="height:4px;">
              <div class="progress-bar-fill" style="width:${roadmap.progress_percentage || 0}%;"></div>
            </div>
            <p style="font-size:0.75rem;color:var(--text-muted);margin-top:4px;">${roadmap.completed_topics || 0} / ${roadmap.total_topics || 0} completed</p>
          </div>
          ${(roadmap.modules || []).map(mod => `
            <div style="padding:10px 0;">
              <p style="padding:6px 18px;font-size:0.72rem;color:var(--text-muted);font-weight:700;text-transform:uppercase;letter-spacing:0.5px;">${mod.title}</p>
              ${(mod.topics || []).map(t => `
                <a href="#/roadmaps/${slug}/topics/${t.slug}" style="display:flex;align-items:center;gap:10px;padding:8px 18px;transition:background 0.15s;${t.slug === topicSlug ? 'background:rgba(99,102,241,0.12);' : ''}">
                  <div style="width:20px;height:20px;border-radius:50%;border:2px solid ${t.completed ? 'var(--emerald)' : t.slug === topicSlug ? 'var(--primary)' : 'rgba(255,255,255,0.2)'};background:${t.completed ? 'var(--emerald)' : 'transparent'};display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                    ${t.completed ? `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3"><path d="M20 6 9 17l-5-5"/></svg>` : ''}
                  </div>
                  <span style="font-size:0.82rem;font-weight:${t.slug === topicSlug ? '700' : '500'};color:${t.slug === topicSlug ? 'var(--text-main)' : t.completed ? 'var(--text-muted)' : 'var(--text-secondary)'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${t.title}</span>
                </a>
              `).join('')}
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  // Bind topic complete button
  const completeBtn = document.getElementById('topic-complete-btn');
  if (completeBtn && isAuth) {
    completeBtn.addEventListener('click', async () => {
      completeBtn.disabled = true;
      const isNowCompleted = !topic.completed;
      try {
        if (isNowCompleted) {
          await api.completeTopic(topic.id);
          topic.completed = true;
          completeBtn.className = 'btn btn-success';
          completeBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6 9 17l-5-5"/></svg> Completed`;
          toast.success('Topic marked as completed!');

          if (nextTopic) {
            setTimeout(() => {
              toast.info(`Next: ${nextTopic.title}`);
            }, 1200);
          }
        } else {
          await api.uncompleteTopic(topic.id);
          topic.completed = false;
          completeBtn.className = 'btn btn-outline';
          completeBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/></svg> Mark Complete`;
        }
      } catch (err) {
        toast.error(err.message || 'Failed to update progress.');
      } finally {
        completeBtn.disabled = false;
      }
    });
  }
}
