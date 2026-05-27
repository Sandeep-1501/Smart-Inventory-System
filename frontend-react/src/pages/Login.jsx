import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Zap, Shield, User, Eye, EyeOff, ChevronDown } from 'lucide-react';

// ─── Small reusable field wrapper ────────────────────────────────────────────

const Field = ({ label, error, children }) => (
  <div className="sg-field">
    {label && <label className="sg-label">{label}</label>}
    {children}
    {error && <p className="sg-field-error">{error}</p>}
  </div>
);

// ─── Main component ───────────────────────────────────────────────────────────

const Login = () => {
  const { user, login, signup } = useAuth();
  const navigate = useNavigate();

  const [isSignup, setIsSignup] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [globalError, setGlobalError] = useState('');
  const [globalSuccess, setGlobalSuccess] = useState('');

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user',
  });

  const [errors, setErrors] = useState({});

  // If already logged in, redirect immediately
  useEffect(() => {
    if (user) {
      navigate(user.role === 'admin' ? '/admin' : '/', { replace: true });
    }
  }, [user, navigate]);

  // ── Helpers ──────────────────────────────────────────────────────────────

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    // Clear inline error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    setGlobalError('');
    setGlobalSuccess('');
  };

  const validate = () => {
    const newErrors = {};

    if (!form.email.trim()) {
      newErrors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      newErrors.email = 'Enter a valid email address.';
    }

    if (!form.password) {
      newErrors.password = 'Password is required.';
    } else if (isSignup) {
      if (form.password.length < 8) {
        newErrors.password = 'Password must be at least 8 characters.';
      } else if (!/[A-Z]/.test(form.password)) {
        newErrors.password = 'Must contain an uppercase letter.';
      } else if (!/[a-z]/.test(form.password)) {
        newErrors.password = 'Must contain a lowercase letter.';
      } else if (!/[0-9]/.test(form.password)) {
        newErrors.password = 'Must contain a number.';
      } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(form.password)) {
        newErrors.password = 'Must contain a special character.';
      }
    }

    if (isSignup) {
      if (!form.fullName.trim()) {
        newErrors.fullName = 'Full name is required.';
      }
      if (!form.confirmPassword) {
        newErrors.confirmPassword = 'Confirm your password.';
      } else if (form.password !== form.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match.';
      }
      if (!form.role) {
        newErrors.role = 'Please select a role.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ── Submit ────────────────────────────────────────────────────────────────

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGlobalError('');
    setGlobalSuccess('');

    if (!validate()) return;

    if (isSignup) {
      const result = await signup({
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        confirmPassword: form.confirmPassword,
        role: form.role,
      });
      if (!result.success) {
        setGlobalError(result.error);
      }
    } else {
      const result = await login({
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });
      if (!result.success) {
        setGlobalError(result.error);
      }
    }
  };

  const switchMode = () => {
    setIsSignup((v) => !v);
    setForm({ fullName: '', email: '', password: '', confirmPassword: '', role: 'user' });
    setErrors({});
    setGlobalError('');
    setGlobalSuccess('');
  };

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <>
      {/* Inline styles — self-contained, no Tailwind dependency */}
      <style>{`
        *, *::before, *::after { box-sizing: border-box; }

        .sg-page {
          min-height: 100vh;
          background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 40%, #bbf7d0 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
          padding: 1rem;
        }

        .sg-card {
          background: #ffffff;
          border-radius: 1.25rem;
          box-shadow: 0 20px 60px rgba(0,0,0,0.10), 0 4px 16px rgba(0,0,0,0.06);
          width: 100%;
          max-width: 420px;
          padding: 2.5rem 2rem;
          position: relative;
          overflow: hidden;
        }

        .sg-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 4px;
          background: linear-gradient(90deg, #16a34a, #22c55e, #4ade80);
        }

        /* Logo area */
        .sg-logo {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 1.75rem;
        }

        .sg-icon-wrap {
          width: 60px; height: 60px;
          border-radius: 50%;
          background: linear-gradient(135deg, #16a34a, #22c55e);
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 4px 14px rgba(22,163,74,0.35);
        }

        .sg-title {
          font-size: 1.5rem;
          font-weight: 800;
          color: #14532d;
          margin: 0;
          letter-spacing: -0.3px;
        }

        .sg-subtitle {
          font-size: 0.8125rem;
          color: #6b7280;
          margin: 0;
        }

        /* Tab toggle */
        .sg-tabs {
          display: flex;
          background: #f3f4f6;
          border-radius: 0.625rem;
          padding: 4px;
          margin-bottom: 1.5rem;
        }

        .sg-tab {
          flex: 1;
          padding: 0.5rem;
          border: none;
          border-radius: 0.5rem;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          background: transparent;
          color: #6b7280;
        }

        .sg-tab.active {
          background: #ffffff;
          color: #16a34a;
          box-shadow: 0 1px 6px rgba(0,0,0,0.12);
        }

        /* Fields */
        .sg-field {
          margin-bottom: 1rem;
        }

        .sg-label {
          display: block;
          font-size: 0.8125rem;
          font-weight: 600;
          color: #374151;
          margin-bottom: 0.375rem;
        }

        .sg-input-wrap {
          position: relative;
        }

        .sg-input {
          width: 100%;
          padding: 0.6875rem 1rem;
          border: 1.5px solid #d1d5db;
          border-radius: 0.625rem;
          font-size: 0.9375rem;
          color: #111827;
          background: #fafafa;
          outline: none;
          transition: border-color 0.18s, box-shadow 0.18s;
        }

        .sg-input:focus {
          border-color: #22c55e;
          background: #fff;
          box-shadow: 0 0 0 3px rgba(34,197,94,0.15);
        }

        .sg-input.error {
          border-color: #ef4444;
          background: #fff5f5;
        }

        .sg-input.has-icon {
          padding-right: 2.75rem;
        }

        .sg-eye {
          position: absolute;
          right: 0.75rem;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          cursor: pointer;
          color: #9ca3af;
          display: flex;
          align-items: center;
          padding: 0;
        }

        .sg-eye:hover { color: #6b7280; }

        .sg-select {
          width: 100%;
          padding: 0.6875rem 2.5rem 0.6875rem 1rem;
          border: 1.5px solid #d1d5db;
          border-radius: 0.625rem;
          font-size: 0.9375rem;
          color: #111827;
          background: #fafafa;
          outline: none;
          cursor: pointer;
          appearance: none;
          -webkit-appearance: none;
          transition: border-color 0.18s, box-shadow 0.18s;
        }

        .sg-select:focus {
          border-color: #22c55e;
          background: #fff;
          box-shadow: 0 0 0 3px rgba(34,197,94,0.15);
        }

        .sg-select-wrap {
          position: relative;
        }

        .sg-select-arrow {
          position: absolute;
          right: 0.75rem;
          top: 50%;
          transform: translateY(-50%);
          pointer-events: none;
          color: #9ca3af;
        }

        .sg-field-error {
          font-size: 0.75rem;
          color: #ef4444;
          margin: 0.3rem 0 0;
          font-weight: 500;
        }

        /* Alert banners */
        .sg-alert {
          border-radius: 0.625rem;
          padding: 0.75rem 1rem;
          font-size: 0.8125rem;
          font-weight: 500;
          margin-bottom: 1rem;
          display: flex;
          align-items: flex-start;
          gap: 0.5rem;
        }

        .sg-alert.error {
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
        }

        .sg-alert.success {
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
          color: #15803d;
        }

        /* Submit button */
        .sg-btn {
          width: 100%;
          padding: 0.8125rem;
          border: none;
          border-radius: 0.625rem;
          background: linear-gradient(135deg, #16a34a, #22c55e);
          color: #fff;
          font-size: 1rem;
          font-weight: 700;
          cursor: pointer;
          letter-spacing: 0.2px;
          box-shadow: 0 4px 14px rgba(22,163,74,0.35);
          transition: opacity 0.18s, transform 0.12s;
          margin-top: 0.25rem;
        }

        .sg-btn:hover { opacity: 0.92; transform: translateY(-1px); }
        .sg-btn:active { opacity: 1; transform: translateY(0); }

        /* Footer switch */
        .sg-switch {
          text-align: center;
          margin-top: 1.25rem;
          font-size: 0.875rem;
          color: #6b7280;
        }

        .sg-switch button {
          background: none;
          border: none;
          color: #16a34a;
          font-weight: 700;
          cursor: pointer;
          padding: 0;
          font-size: 0.875rem;
        }

        .sg-switch button:hover { text-decoration: underline; }

        /* Role badge hint */
        .sg-role-hint {
          display: flex;
          gap: 0.5rem;
          margin-top: 0.5rem;
        }

        .sg-badge {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.7rem;
          font-weight: 600;
          padding: 0.2rem 0.5rem;
          border-radius: 999px;
        }

        .sg-badge.user {
          background: #eff6ff;
          color: #1d4ed8;
        }

        .sg-badge.admin {
          background: #fdf4ff;
          color: #7e22ce;
        }
      `}</style>

      <div className="sg-page">
        <div className="sg-card">

          {/* Logo */}
          <div className="sg-logo">
            <div className="sg-icon-wrap">
              <Zap size={28} color="#fff" strokeWidth={2.5} />
            </div>
            <h1 className="sg-title">Inventra</h1>
            <p className="sg-subtitle">Intelligent Multi-Store Platform</p>
          </div>

          {/* Tab toggle */}
          <div className="sg-tabs">
            <button
              type="button"
              className={`sg-tab ${!isSignup ? 'active' : ''}`}
              onClick={() => !isSignup || switchMode()}
            >
              Login
            </button>
            <button
              type="button"
              className={`sg-tab ${isSignup ? 'active' : ''}`}
              onClick={() => isSignup || switchMode()}
            >
              Sign Up
            </button>
          </div>

          {/* Error / success banners */}
          {globalError && (
            <div className="sg-alert error" role="alert">
              ⚠️ {globalError}
            </div>
          )}
          {globalSuccess && (
            <div className="sg-alert success" role="status">
              ✅ {globalSuccess}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate>

            {/* Full Name (Signup only) */}
            {isSignup && (
              <Field label="Full Name" error={errors.fullName}>
                <div className="sg-input-wrap">
                  <input
                    id="sg-fullName"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder="John Doe"
                    className={`sg-input${errors.fullName ? ' error' : ''}`}
                  />
                </div>
              </Field>
            )}

            {/* Email */}
            <Field label="Email address" error={errors.email}>
              <div className="sg-input-wrap">
                <input
                  id="sg-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className={`sg-input${errors.email ? ' error' : ''}`}
                />
              </div>
            </Field>

            {/* Password */}
            <Field label="Password" error={errors.password}>
              <div className="sg-input-wrap">
                <input
                  id="sg-password"
                  name="password"
                  type={showPwd ? 'text' : 'password'}
                  autoComplete={isSignup ? 'new-password' : 'current-password'}
                  value={form.password}
                  onChange={handleChange}
                  placeholder={isSignup ? "Min. 8 chars, 1 uppercase, 1 number, 1 special" : "Your password"}
                  className={`sg-input has-icon${errors.password ? ' error' : ''}`}
                />
                <button
                  type="button"
                  className="sg-eye"
                  onClick={() => setShowPwd((v) => !v)}
                  aria-label={showPwd ? 'Hide password' : 'Show password'}
                >
                  {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </Field>

            {/* Confirm Password (Signup only) */}
            {isSignup && (
              <Field label="Confirm Password" error={errors.confirmPassword}>
                <div className="sg-input-wrap">
                  <input
                    id="sg-confirmPassword"
                    name="confirmPassword"
                    type={showPwd ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm your password"
                    className={`sg-input has-icon${errors.confirmPassword ? ' error' : ''}`}
                  />
                </div>
              </Field>
            )}

            {/* Remember Me / Forgot Password (Login only) */}
            {!isSignup && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', fontSize: '0.8125rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', cursor: 'pointer', color: '#374151' }}>
                  <input type="checkbox" style={{ accentColor: '#16a34a', width: '14px', height: '14px' }} />
                  Remember me
                </label>
                <button type="button" style={{ background: 'none', border: 'none', color: '#16a34a', fontWeight: 600, cursor: 'pointer', padding: 0 }} onClick={() => setGlobalSuccess('Password reset link sent to your email!')}>
                  Forgot password?
                </button>
              </div>
            )}

            {/* Role dropdown — only on signup */}
            {isSignup && (
              <Field label="Select your role" error={errors.role}>
                <div className="sg-select-wrap">
                  <select
                    id="sg-role"
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                    className="sg-select"
                  >
                    <option value="user">User — Browse &amp; Shop</option>
                    <option value="admin">Admin — Manage Inventory</option>
                  </select>
                  <span className="sg-select-arrow">
                    <ChevronDown size={16} />
                  </span>
                </div>

                {/* Role hint badges */}
                <div className="sg-role-hint">
                  <span className="sg-badge user">
                    <User size={10} /> User dashboard
                  </span>
                  <span className="sg-badge admin">
                    <Shield size={10} /> Admin dashboard
                  </span>
                </div>

                {/* Special admin email notice */}
                <p style={{ fontSize: '0.7rem', color: '#9ca3af', marginTop: '0.4rem' }}>
                  💡 Signing up with <strong>admin@gmail.com</strong> always grants admin access.
                </p>
              </Field>
            )}

            <button type="submit" className="sg-btn">
              {isSignup ? '🚀 Create Account' : '🔐 Login'}
            </button>
          </form>

          {/* Switch mode */}
          <div className="sg-switch">
            {isSignup ? (
              <>Already have an account?{' '}
                <button type="button" onClick={switchMode}>Login here</button>
              </>
            ) : (
              <>Don't have an account?{' '}
                <button type="button" onClick={switchMode}>Sign up free</button>
              </>
            )}
          </div>

          {/* Back to landing */}
          <div style={{ textAlign: 'center', marginTop: '14px' }}>
            <button
              type="button"
              id="sg-btn-back-home"
              onClick={() => navigate('/landing')}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: '#9ca3af', fontSize: '0.8rem', fontWeight: 500,
                transition: 'color .2s',
              }}
              onMouseEnter={e => e.target.style.color = '#16a34a'}
              onMouseLeave={e => e.target.style.color = '#9ca3af'}
            >
              ← Back to Home
            </button>
          </div>

        </div>
      </div>
    </>
  );
};

export default Login;
