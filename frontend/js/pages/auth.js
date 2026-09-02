/**
 * LifeOS AI - Auth Pages (Login & Register)
 */

import { store } from '../store.js';
import { router } from '../router.js';
import { toast } from '../components/toast.js';

export function renderLogin() {
  const main = document.getElementById('app-main');
  main.innerHTML = `
    <div style="max-width: 440px; margin: 32px auto 60px;">
      <div class="card" style="padding: 36px 28px;">
        <div style="text-align: center; margin-bottom: 28px;">
          <div class="brand-icon" style="margin: 0 auto 16px; width: 48px; height: 48px;">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M12 2 2 7l10 5 10-5-10-5Z"/>
              <path d="m2 17 10 5 10-5"/>
              <path d="m2 12 10 5 10-5"/>
            </svg>
          </div>
          <h2 style="font-size: 1.6rem; font-weight: 800; margin-bottom: 6px;">Welcome to LifeOS AI</h2>
          <p style="color: var(--text-secondary); font-size: 0.9rem;">Sign in to resume your learning roadmap</p>
        </div>

        <form id="login-form">
          <div class="form-group">
            <label class="form-label" for="login-email">Email Address</label>
            <input type="email" id="login-email" class="form-input" placeholder="name@domain.com" required autocomplete="email">
          </div>

          <div class="form-group">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <label class="form-label" for="login-password">Password</label>
            </div>
            <input type="password" id="login-password" class="form-input" placeholder="••••••••" required autocomplete="current-password">
          </div>

          <button type="submit" id="login-submit-btn" class="btn btn-primary" style="width:100%;margin-top:8px;">
            Sign In
          </button>
        </form>

        <div style="margin-top: 24px; padding-top: 20px; border-top: 1px solid var(--border-subtle);">
          <div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 12px; text-align: center;">
            ⚡ Quick Demo Access
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            <button type="button" id="quick-demo-learner" class="btn btn-secondary btn-sm" style="font-size: 0.8rem;">
              👤 Demo Learner
            </button>
            <button type="button" id="quick-demo-admin" class="btn btn-secondary btn-sm" style="font-size: 0.8rem; border-color: rgba(245, 158, 11, 0.4); color: #fcd34d;">
              👑 Admin User
            </button>
          </div>
        </div>

        <div style="text-align: center; margin-top: 24px; font-size: 0.875rem; color: var(--text-secondary);">
          Don't have an account? 
          <a href="#/register" style="color: var(--primary-light); font-weight: 600; text-decoration: underline;">Create account</a>
        </div>
      </div>
    </div>
  `;

  const form = document.getElementById('login-form');
  const emailInput = document.getElementById('login-email');
  const passInput = document.getElementById('login-password');
  const submitBtn = document.getElementById('login-submit-btn');

  // Quick login listeners
  document.getElementById('quick-demo-learner')?.addEventListener('click', () => {
    emailInput.value = 'demo@lifeos.ai';
    passInput.value = 'Learner@123';
    form.dispatchEvent(new Event('submit'));
  });

  document.getElementById('quick-demo-admin')?.addEventListener('click', () => {
    emailInput.value = 'admin@lifeos.ai';
    passInput.value = 'Admin@123';
    form.dispatchEvent(new Event('submit'));
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="pulse-glow" style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#fff;margin-right:8px;"></span> Signing in...`;

    try {
      const res = await store.login(emailInput.value.trim(), passInput.value);
      toast.success(res.message || 'Signed in successfully!');
      router.navigate('/dashboard');
    } catch (err) {
      toast.error(err.message || 'Login failed. Please check your credentials.');
      submitBtn.disabled = false;
      submitBtn.innerText = 'Sign In';
    }
  });
}

export function renderRegister() {
  const main = document.getElementById('app-main');
  main.innerHTML = `
    <div style="max-width: 460px; margin: 32px auto 60px;">
      <div class="card" style="padding: 36px 28px;">
        <div style="text-align: center; margin-bottom: 28px;">
          <div class="brand-icon" style="margin: 0 auto 16px; width: 48px; height: 48px;">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/>
            </svg>
          </div>
          <h2 style="font-size: 1.6rem; font-weight: 800; margin-bottom: 6px;">Start Your Learning Journey</h2>
          <p style="color: var(--text-secondary); font-size: 0.9rem;">Join LifeOS AI and track your tech skills</p>
        </div>

        <form id="register-form">
          <div class="form-group">
            <label class="form-label" for="reg-name">Full Name</label>
            <input type="text" id="reg-name" class="form-input" placeholder="Alex Vance" required autocomplete="name">
          </div>

          <div class="form-group">
            <label class="form-label" for="reg-email">Email Address</label>
            <input type="email" id="reg-email" class="form-input" placeholder="alex@domain.com" required autocomplete="email">
          </div>

          <div class="form-group">
            <label class="form-label" for="reg-password">Password (min 6 characters)</label>
            <input type="password" id="reg-password" class="form-input" placeholder="••••••••" minlength="6" required autocomplete="new-password">
          </div>

          <div class="form-group">
            <label class="form-label" for="reg-confirm">Confirm Password</label>
            <input type="password" id="reg-confirm" class="form-input" placeholder="••••••••" minlength="6" required autocomplete="new-password">
          </div>

          <button type="submit" id="reg-submit-btn" class="btn btn-primary" style="width:100%;margin-top:8px;">
            Create Free Account
          </button>
        </form>

        <div style="text-align: center; margin-top: 24px; font-size: 0.875rem; color: var(--text-secondary);">
          Already have an account? 
          <a href="#/login" style="color: var(--primary-light); font-weight: 600; text-decoration: underline;">Sign in</a>
        </div>
      </div>
    </div>
  `;

  const form = document.getElementById('register-form');
  const nameInput = document.getElementById('reg-name');
  const emailInput = document.getElementById('reg-email');
  const passInput = document.getElementById('reg-password');
  const confirmInput = document.getElementById('reg-confirm');
  const submitBtn = document.getElementById('reg-submit-btn');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (passInput.value !== confirmInput.value) {
      toast.error('Passwords do not match.');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="pulse-glow" style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#fff;margin-right:8px;"></span> Creating account...`;

    try {
      const res = await store.register(
        nameInput.value.trim(),
        emailInput.value.trim(),
        passInput.value,
        confirmInput.value
      );
      toast.success(res.message || 'Account created successfully!');
      router.navigate('/dashboard');
    } catch (err) {
      toast.error(err.message || 'Registration failed. Please check form errors.');
      submitBtn.disabled = false;
      submitBtn.innerText = 'Create Free Account';
    }
  });
}
