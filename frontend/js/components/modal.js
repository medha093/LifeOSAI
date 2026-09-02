/**
 * LifeOS AI - Modal & Video Player Component
 */

class ModalManager {
  constructor() {
    this.activeModal = null;
  }

  showVideo(title, youtubeUrl) {
    if (!youtubeUrl) return;

    // Parse YouTube ID
    let videoId = '';
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = youtubeUrl.match(regExp);
    if (match && match[2].length === 11) {
      videoId = match[2];
    }

    if (!videoId) {
      // Fallback: safe open in new tab
      window.open(youtubeUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`;

    const html = `
      <div class="modal-overlay active" id="video-modal-overlay">
        <div class="modal-card modal-video-card">
          <div class="modal-header" style="background:#111827;border-bottom:1px solid rgba(255,255,255,0.1);">
            <div style="display:flex;align-items:center;gap:10px;">
              <span class="badge badge-rose" style="font-size:0.7rem;">YOUTUBE RESOURCE</span>
              <h3 class="modal-title" style="font-size:1.05rem;max-width:500px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${title}</h3>
            </div>
            <button class="btn btn-secondary btn-icon" id="close-video-modal" title="Close">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </button>
          </div>
          <div class="video-responsive-wrap">
            <iframe 
              src="${embedUrl}" 
              title="${title}" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowfullscreen>
            </iframe>
          </div>
          <div style="padding:14px 20px;background:#0b0f19;display:flex;align-items:center;justify-content:space-between;">
            <span style="font-size:0.8rem;color:var(--text-secondary);">Opened in verified secure player</span>
            <a href="${youtubeUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">
              Open in YouTube ↗
            </a>
          </div>
        </div>
      </div>
    `;

    this.render(html, () => {
      document.getElementById('close-video-modal')?.addEventListener('click', () => this.close());
    });
  }

  showCustom(title, bodyHtml, footerButtonsHtml = '') {
    const html = `
      <div class="modal-overlay active" id="custom-modal-overlay">
        <div class="modal-card">
          <div class="modal-header">
            <h3 class="modal-title">${title}</h3>
            <button class="btn btn-secondary btn-icon" id="close-custom-modal">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </button>
          </div>
          <div class="modal-body">${bodyHtml}</div>
          ${footerButtonsHtml ? `<div class="modal-footer">${footerButtonsHtml}</div>` : ''}
        </div>
      </div>
    `;

    this.render(html, () => {
      document.getElementById('close-custom-modal')?.addEventListener('click', () => this.close());
    });
  }

  render(html, onMounted) {
    this.close();
    const wrapper = document.createElement('div');
    wrapper.id = 'active-modal-container';
    wrapper.innerHTML = html;
    document.body.appendChild(wrapper);
    this.activeModal = wrapper;

    const overlay = wrapper.querySelector('.modal-overlay');
    if (overlay) {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) this.close();
      });
    }

    if (onMounted) onMounted();
  }

  close() {
    if (this.activeModal) {
      this.activeModal.remove();
      this.activeModal = null;
    }
  }
}

export const modal = new ModalManager();
