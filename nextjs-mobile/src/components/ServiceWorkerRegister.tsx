'use client';

import React, { useEffect, useState } from 'react';
import { WifiOff, Download, X } from 'lucide-react';
import { clearApiCache } from '@/lib/api';

const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION || 'v1';
const VERSION_STORAGE_KEY = 'cph_app_version';

export default function ServiceWorkerRegister() {
  const [isOffline, setIsOffline] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // 1. Version-based cache reset (driven by NEXT_PUBLIC_APP_VERSION in .env)
    let versionChanged = false;
    try {
      const prevVersion = localStorage.getItem(VERSION_STORAGE_KEY);
      if (prevVersion !== APP_VERSION) {
        versionChanged = Boolean(prevVersion);
        clearApiCache();
        if ('caches' in window) {
          caches.keys().then((keys) => {
            keys.forEach((key) => {
              if (!key.endsWith(`-${APP_VERSION}`)) {
                caches.delete(key);
              }
            });
          });
        }
        localStorage.setItem(VERSION_STORAGE_KEY, APP_VERSION);
      }
    } catch {
      // ignore storage errors
    }

    // 2. Register versioned Service Worker (/sw.js?v=...)
    if ('serviceWorker' in navigator) {
      let refreshing = false;
      const onControllerChange = () => {
        if (refreshing || !versionChanged) return;
        refreshing = true;
        window.location.reload();
      };
      navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);

      navigator.serviceWorker
        .register(`/sw.js?v=${encodeURIComponent(APP_VERSION)}`)
        .then((reg) => {
          reg.update().catch(() => {});
        })
        .catch((err) => {
          console.warn('[PWA] Service Worker registration failed:', err);
        });

      return () => {
        navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
      };
    }
  }, []);

  useEffect(() => {

    // 2. Track Online/Offline Status
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    if (typeof window !== 'undefined') {
      setIsOffline(!navigator.onLine);
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
    }

    // 3. PWA Install Prompt Listener
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      // Show install prompt if not previously dismissed
      const dismissed = localStorage.getItem('pwa_prompt_dismissed');
      if (!dismissed) {
        setShowInstallBanner(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setShowInstallBanner(false);
    }
    setDeferredPrompt(null);
  };

  const dismissInstall = () => {
    setShowInstallBanner(false);
    localStorage.setItem('pwa_prompt_dismissed', 'true');
  };

  return (
    <>
      {/* Offline Toast Banner */}
      {isOffline && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-amber-600 text-white text-xs py-2 px-4 flex items-center justify-between shadow-md transition-all">
          <div className="flex items-center space-x-2">
            <WifiOff className="w-4 h-4 animate-pulse text-amber-200" />
            <span className="font-medium">
              Offline Mode — Preloaded layout & cached data active
            </span>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="text-[11px] underline font-semibold hover:text-amber-100"
          >
            Retry
          </button>
        </div>
      )}

      {/* PWA Install Action Pill / Banner */}
      {showInstallBanner && !isOffline && (
        <div className="fixed bottom-20 left-4 right-4 z-40 max-w-sm mx-auto bg-slate-900/95 backdrop-blur-md text-white p-3.5 rounded-2xl shadow-xl flex items-center justify-between border border-slate-700/60 animate-sheet-up">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-brand flex items-center justify-center font-bold text-white shadow-sm">
              CPH
            </div>
            <div>
              <p className="text-xs font-semibold leading-tight">Install Copenhagen Memories</p>
              <p className="text-[11px] text-slate-300">Fast native app experience</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleInstallClick}
              className="bg-brand hover:bg-brand-600 text-white text-xs font-semibold px-3 py-1.5 rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Install</span>
            </button>
            <button
              onClick={dismissInstall}
              className="text-slate-400 hover:text-white p-1 rounded-lg"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
