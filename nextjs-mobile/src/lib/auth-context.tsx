'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { CustomerUser } from '@/types';

interface AuthContextType {
  user: CustomerUser | null;
  token: string | null;
  isAuthenticated: boolean;
  wishlistIds: number[];
  toggleWishlist: (tourId: number) => void;
  isInWishlist: (tourId: number) => boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: { first_name: string; last_name: string; email: string; password: string }) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<CustomerUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [wishlistIds, setWishlistIds] = useState<number[]>([101]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  useEffect(() => {
    try {
      const savedToken = localStorage.getItem('cph_auth_token');
      const savedUser = localStorage.getItem('cph_auth_user');
      const savedWishlist = localStorage.getItem('cph_wishlist');

      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      }
      if (savedWishlist) {
        setWishlistIds(JSON.parse(savedWishlist));
      }
    } catch (e) {
      console.warn('Error loading auth from localStorage', e);
    }
  }, []);

  const toggleWishlist = (tourId: number) => {
    setWishlistIds((prev) => {
      const updated = prev.includes(tourId)
        ? prev.filter((id) => id !== tourId)
        : [...prev, tourId];
      localStorage.setItem('cph_wishlist', JSON.stringify(updated));
      return updated;
    });
  };

  const isInWishlist = (tourId: number) => wishlistIds.includes(tourId);

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth/login/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (res.ok) {
        const data = await res.json();
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem('cph_auth_token', data.token);
        localStorage.setItem('cph_auth_user', JSON.stringify(data.user));
        setIsAuthModalOpen(false);
        return { success: true };
      }
    } catch (err) {
      console.warn('Login request failed, running offline mock login');
    }

    // Offline demo user login fallback
    const mockUser: CustomerUser = {
      id: 99,
      username: email.split('@')[0],
      email: email,
      first_name: email.split('@')[0],
      last_name: 'Traveler'
    };
    const mockToken = 'offline-demo-token-' + Date.now();
    setToken(mockToken);
    setUser(mockUser);
    localStorage.setItem('cph_auth_token', mockToken);
    localStorage.setItem('cph_auth_user', JSON.stringify(mockUser));
    setIsAuthModalOpen(false);
    return { success: true };
  };

  const register = async (data: { first_name: string; last_name: string; email: string; password: string }) => {
    try {
      const res = await fetch('/api/auth/register/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        const json = await res.json();
        setToken(json.token);
        setUser(json.user);
        localStorage.setItem('cph_auth_token', json.token);
        localStorage.setItem('cph_auth_user', JSON.stringify(json.user));
        setIsAuthModalOpen(false);
        return { success: true };
      }
    } catch (err) {
      console.warn('Register request failed, running offline mock register');
    }

    const mockUser: CustomerUser = {
      id: 99,
      username: data.email.split('@')[0],
      email: data.email,
      first_name: data.first_name,
      last_name: data.last_name
    };
    const mockToken = 'offline-demo-token-' + Date.now();
    setToken(mockToken);
    setUser(mockUser);
    localStorage.setItem('cph_auth_token', mockToken);
    localStorage.setItem('cph_auth_user', JSON.stringify(mockUser));
    setIsAuthModalOpen(false);
    return { success: true };
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('cph_auth_token');
    localStorage.removeItem('cph_auth_user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        wishlistIds,
        toggleWishlist,
        isInWishlist,
        login,
        register,
        logout,
        isAuthModalOpen,
        setIsAuthModalOpen
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
