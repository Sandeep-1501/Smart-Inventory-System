import React, { createContext, useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const SESSION_KEY = 'sg_session';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getSession = () => {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY)) || null;
  } catch {
    return null;
  }
};

const saveSession = (session) => {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
};

const clearSession = () => {
  localStorage.removeItem(SESSION_KEY);
};

// ─── Provider ─────────────────────────────────────────────────────────────────

export const AuthProvider = ({ children }) => {
  // Start with loading=true so Layout waits before checking user
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Restore persisted session on page load/refresh
  useEffect(() => {
    const session = getSession();
    if (session) {
      setUser(session);
    }
    // Only flip loading off AFTER user state is set
    setLoading(false);

    // Auto logout on 401 Unauthorized
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401 && window.location.pathname !== '/login') {
          clearSession();
          setUser(null);
          navigate('/login');
        }
        return Promise.reject(error);
      }
    );
    return () => axios.interceptors.response.eject(interceptor);
  }, [navigate]);

  /**
   * signup – registers a new user via the backend API.
   * Does NOT navigate — the Login.jsx useEffect handles that once `user` updates.
   * Returns { success, error }
   */
  const signup = async ({ fullName, email, password, confirmPassword, role }) => {
    if (!email || !password || !role) {
      return { success: false, error: 'All fields are required.' };
    }

    try {
      await axios.post(`${API_BASE}/auth/register`, {
        username: email.trim().toLowerCase(),
        password: password,
        confirm_password: confirmPassword,
        display_name: fullName,
        role: role,
      });

      // After successful registration, log them in
      return await login({ email, password });
    } catch (err) {
      const detail = err?.response?.data?.detail;
      return {
        success: false,
        error: detail || 'Registration failed. Please try again.',
      };
    }
  };

  /**
   * login – authenticates via the backend API.
   * Does NOT navigate — the Login.jsx useEffect handles navigation once
   * `user` state is committed to context, avoiding the Layout race condition.
   * Returns { success, error }
   */
  const login = async ({ email, password }) => {
    if (!email || !password) {
      return { success: false, error: 'Email and password are required.' };
    }

    try {
      clearSession();
      sessionStorage.clear();

      const { data } = await axios.post(`${API_BASE}/auth/login`, {
        username: email.trim().toLowerCase(),
        password: password,
      });

      // data = { access_token, token_type, role }
      const role = data.role || 'user';
      const session = {
        email: email.trim().toLowerCase(),
        role,
        token: data.access_token,
      };

      saveSession(session);
      setUser(session); // ← triggers Login.jsx's useEffect → navigates AFTER state is committed

      return { success: true };
    } catch (err) {
      const detail = err?.response?.data?.detail;
      const message = err?.response ? detail : err.message;

      if (detail === 'User not found') {
        return {
          success: false,
          error: 'No account found with this email. Please sign up first.',
        };
      }
      if (detail === 'Incorrect password') {
        return { success: false, error: 'Incorrect password. Please try again.' };
      }

      return {
        success: false,
        error: detail || message || 'Login failed. Please check your credentials.',
      };
    }
  };

  const logout = () => {
    clearSession();
    sessionStorage.clear();
    setUser(null);
    navigate('/login');
  };

  const value = {
    user,      // { email, role, token } | null
    login,
    signup,
    logout,
    loading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
