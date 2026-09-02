/**
 * LifeOS AI - Reactive State Store
 */

import { api } from './api.js';

class Store {
  constructor() {
    this.state = {
      user: null,
      isAuthenticated: false,
      isAdmin: false,
      loading: true,
      currentRoadmap: null,
      dashboardStats: null,
    };
    this.listeners = [];
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    for (const listener of this.listeners) {
      listener(this.state);
    }
  }

  setState(newState) {
    this.state = { ...this.state, ...newState };
    this.notify();
  }

  async initAuth() {
    const token = api.getToken();
    if (!token) {
      this.setState({ user: null, isAuthenticated: false, isAdmin: false, loading: false });
      return;
    }

    try {
      const res = await api.getMe();
      if (res.success && res.data) {
        const user = res.data;
        this.setState({
          user,
          isAuthenticated: true,
          isAdmin: user.role === 'admin',
          loading: false
        });
      } else {
        this.logout();
      }
    } catch (err) {
      console.warn("Auth initialization token check failed:", err);
      this.logout();
    }
  }

  async login(email, password) {
    const res = await api.login(email, password);
    if (res.success && res.data) {
      const user = res.data.user;
      this.setState({
        user,
        isAuthenticated: true,
        isAdmin: user.role === 'admin',
        loading: false
      });
    }
    return res;
  }

  async register(name, email, password, confirmPassword, role) {
    const res = await api.register(name, email, password, confirmPassword, role);
    if (res.success && res.data) {
      const user = res.data.user;
      this.setState({
        user,
        isAuthenticated: true,
        isAdmin: user.role === 'admin',
        loading: false
      });
    }
    return res;
  }

  async logout() {
    await api.logout();
    this.setState({
      user: null,
      isAuthenticated: false,
      isAdmin: false,
      loading: false,
      currentRoadmap: null,
      dashboardStats: null
    });
  }
}

export const store = new Store();
