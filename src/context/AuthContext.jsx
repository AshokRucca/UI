import React, { createContext, useState, useEffect } from 'react';
import apiConfig from '../services/api';

export const AuthContext = createContext();

// Utility to decode JWT claims in pure JS
const decodeToken = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (err) {
    console.error('Failed to decode token:', err);
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  // ── On mount: restore session from stored token ──────────────────────────
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        const payload = decodeToken(storedToken);
        if (payload) {
          setUser({
            id: payload.id || payload.sub || '',
            email: payload.email || '',
            name: payload.name || payload.email?.split('@')[0] || 'User',
            role: payload.role || (payload.email === 'admin@lms.com' ? 'admin' : 'user'),
            isFirstLogin: payload.isFirstLogin || false,
          });
          setToken(storedToken);
        } else {
          localStorage.removeItem('token');
          setUser(null);
          setToken(null);
        }
      }
      setLoading(false);
    };
    initializeAuth();
  }, []);

  // ── Login ────────────────────────────────────────────────────────────────
  const login = async (email, password) => {
    try {
      const cleanEmail = email.toLowerCase().trim();
      const isAdminEmail = cleanEmail === 'admin@lms.com';
      const loginUrl = isAdminEmail ? apiConfig.adminLogin : apiConfig.userLogin;

      const res = await fetch(loginUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password }),
      });
      const data = await res.json();

      if (res.ok && (data.token || data.success)) {
        const activeToken = data.token;
        localStorage.setItem('token', activeToken);
        setToken(activeToken);

        const payload = decodeToken(activeToken);
        const userObj = {
          id: payload?.id || payload?.sub || '',
          email: payload?.email || cleanEmail,
          name: payload?.name || cleanEmail.split('@')[0],
          role: payload?.role || data.role || (isAdminEmail ? 'admin' : 'user'),
          isFirstLogin: data.isFirstLogin || payload?.isFirstLogin || false,
        };
        setUser(userObj);
        return { success: true, isFirstLogin: userObj.isFirstLogin, user: userObj };
      } else {
        return { success: false, message: data.error || data.message || 'Invalid email or password.' };
      }
    } catch (err) {
      console.error('Login error:', err);
      return { success: false, message: 'Server communication error. Please try again.' };
    }
  };

  // ── Logout ───────────────────────────────────────────────────────────────
  const logout = async () => {
    localStorage.removeItem('token');
    setUser(null);
    setToken(null);
  };

  // ── Update Profile (In-Memory Mock since endpoint is deprecated) ──────────
  const updateProfile = async (name, email) => {
    try {
      setUser((prev) => (prev ? { ...prev, name, email } : null));
      return { success: true, message: 'Profile updated locally.' };
    } catch (err) {
      console.error('Update profile error:', err);
      return { success: false, message: 'Failed to update profile.' };
    }
  };

  // ── Change Password ──────────────────────────────────────────────────────
  const changePassword = async (currentPassword, newPassword) => {
    try {
      const res = await fetch(apiConfig.changePassword, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ newPassword }),
      });
      const data = await res.json();

      if (res.ok) {
        setUser((prev) => (prev ? { ...prev, isFirstLogin: false } : null));
        return { success: true, message: data.message || 'Password changed successfully!' };
      }
      return { success: false, message: data.error || data.message || 'Failed to update password.' };
    } catch (err) {
      console.error('Change password error:', err);
      return { success: false, message: 'Failed to connect to the server.' };
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, token, loading, login, logout, updateProfile, changePassword }}
    >
      {children}
    </AuthContext.Provider>
  );
};
