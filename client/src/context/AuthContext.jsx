import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { TOKEN_STORAGE_KEY } from '../lib/api';
import {
  completeUserProfile,
  fetchCurrentUser,
  loginUser,
  registerUser,
} from '../services/authService';
import { updateProfile as updateProfileRequest } from '../services/userService';

const AuthContext = createContext(null);

export function getDashboardPath(role) {
  switch (role) {
    case 'PATIENT':
      return '/patient/dashboard';
    case 'DOCTOR':
      return '/doctor/dashboard';
    case 'ADMIN':
      return '/admin/dashboard';
    default:
      return '/';
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
  }, []);

  const initializeAuth = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const data = await fetchCurrentUser();
      setUser(data.user || null);
    } catch {
      clearSession();
    } finally {
      setIsLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  useEffect(() => {
    const onUnauthorized = () => {
      setUser(null);
    };
    window.addEventListener('auth:unauthorized', onUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', onUnauthorized);
  }, []);

  const register = useCallback(async (payload) => {
    const data = await registerUser(payload);
    if (data.token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    }
    setUser(data.user);
    return data;
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await loginUser(credentials);
    if (data.token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    }
    setUser(data.user);
    return data;
  }, []);

  const handleOAuthCallback = useCallback(
    async (token) => {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
      try {
        const data = await fetchCurrentUser();
        setUser(data.user);
        return data.user;
      } catch (error) {
        clearSession();
        throw error;
      }
    },
    [clearSession]
  );

  const completeProfile = useCallback(async (payload) => {
    const data = await completeUserProfile(payload);
    setUser(data.user);
    return data;
  }, []);

  const updateUserProfile = useCallback(async (payload) => {
    const data = await updateProfileRequest(payload);
    setUser(data.user);
    return data;
  }, []);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      role: user?.role || null,
      isProfileComplete:
        user?.authProvider === 'LOCAL' || Boolean(user?.isProfileComplete),
      register,
      login,
      handleOAuthCallback,
      completeProfile,
      updateUserProfile,
      logout,
      refreshUser: initializeAuth,
    }),
    [
      user,
      isLoading,
      register,
      login,
      handleOAuthCallback,
      completeProfile,
      updateUserProfile,
      logout,
      initializeAuth,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
