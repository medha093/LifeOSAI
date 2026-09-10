/**
 * LifeOS AI - Centralized REST API Client
 */

const API_BASE = '/api';

class ApiClient {
  constructor() {
    this.token = localStorage.getItem('lifeos_token') || null;
  }

  setToken(token) {
    this.token = token;
    if (token) {
      localStorage.setItem('lifeos_token', token);
    } else {
      localStorage.removeItem('lifeos_token');
    }
  }

  getToken() {
    return this.token || localStorage.getItem('lifeos_token');
  }

  async request(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(options.headers || {})
    };

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Token ${token}`;
    }

    const config = {
      ...options,
      headers
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        // If 401 Unauthorized, notify store/app
        if (response.status === 401 && !endpoint.includes('/auth/login')) {
          this.setToken(null);
          window.dispatchEvent(new CustomEvent('lifeos:unauthorized'));
        }
        
        const errorMsg = data.message || `Request failed with status ${response.status}`;
        const error = new Error(errorMsg);
        error.status = response.status;
        error.errors = data.errors || {};
        throw error;
      }

      return data;
    } catch (error) {
      console.error(`API Error on [${options.method || 'GET'} ${endpoint}]:`, error);
      throw error;
    }
  }

  // ==========================================
  // Authentication Endpoints
  // ==========================================

  async register(name, email, password, confirmPassword = null, role = 'user') {
    const payload = { name, email, password, role };
    if (confirmPassword) payload.confirm_password = confirmPassword;
    const res = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    if (res.data && res.data.token) {
      this.setToken(res.data.token);
    }
    return res;
  }

  async login(email, password) {
    const res = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    if (res.data && res.data.token) {
      this.setToken(res.data.token);
    }
    return res;
  }

  async logout() {
    try {
      await this.request('/auth/logout', { method: 'POST' });
    } catch (e) {
      // Ignore errors on logout
    } finally {
      this.setToken(null);
    }
  }

  async getMe() {
    return this.request('/auth/me');
  }

  async updateMe(data) {
    return this.request('/auth/me', {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
  }

  // ==========================================
  // Roadmaps Endpoints
  // ==========================================

  async getRoadmaps(params = {}) {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (params.category) query.set('category', params.category);
    if (params.difficulty) query.set('difficulty', params.difficulty);
    if (params.all) query.set('all', 'true');
    
    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request(`/roadmaps${qs}`);
  }

  async getRoadmapBySlug(slug) {
    return this.request(`/roadmaps/${slug}`);
  }

  async createRoadmap(data) {
    return this.request('/roadmaps', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async updateRoadmap(id, data) {
    return this.request(`/roadmaps/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  async deleteRoadmap(id) {
    return this.request(`/roadmaps/${id}`, {
      method: 'DELETE'
    });
  }

  // ==========================================
  // Modules Endpoints
  // ==========================================

  async createModule(roadmapId, data) {
    return this.request(`/roadmaps/${roadmapId}/modules`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async updateModule(id, data) {
    return this.request(`/modules/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  async deleteModule(id) {
    return this.request(`/modules/${id}`, {
      method: 'DELETE'
    });
  }

  // ==========================================
  // Topics Endpoints
  // ==========================================

  async createTopic(moduleId, data) {
    return this.request(`/modules/${moduleId}/topics`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async updateTopic(id, data) {
    return this.request(`/topics/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  async deleteTopic(id) {
    return this.request(`/topics/${id}`, {
      method: 'DELETE'
    });
  }

  // ==========================================
  // Progress Endpoints
  // ==========================================

  async getRoadmapProgress(roadmapId) {
    return this.request(`/roadmaps/${roadmapId}/progress`);
  }

  async completeTopic(topicId) {
    return this.request(`/topics/${topicId}/complete`, {
      method: 'POST'
    });
  }

  async uncompleteTopic(topicId) {
    return this.request(`/topics/${topicId}/uncomplete`, {
      method: 'POST'
    });
  }

  async getUserProgress() {
    return this.request('/users/me/progress');
  }

  // ==========================================
  // Admin Endpoints
  // ==========================================

  async getAdminUsers() {
    return this.request('/admin/users');
  }

  async deleteAdminUser(id) {
    return this.request(`/admin/users/${id}`, {
      method: 'DELETE'
    });
  }
  async generateRoadmap(goal, level, hoursPerWeek) {
    return this.request('/ai/generate-roadmap/', {
        method: 'POST',
        body: JSON.stringify({
            goal: goal,
            level: level,
            hours_per_week: hoursPerWeek
        })
    });
}
}

export const api = new ApiClient();
