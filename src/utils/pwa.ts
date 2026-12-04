import { Capacitor } from '@capacitor/core';

export function registerOfflineServiceWorker(): void {
  if (
    typeof window === 'undefined' ||
    Capacitor.isNativePlatform() ||
    !('serviceWorker' in navigator)
  ) {
    return;
  }

  const isSecureContextForSw =
    window.location.protocol === 'https:' ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1';

  if (!isSecureContextForSw) {
    return;
  }

  window.addEventListener(
    'load',
    () => {
      void navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {
        // Ignore registration errors in restricted webviews.
      });
    },
    { once: true },
  );
}

export function setupViewportHeightSync(): () => void {
  if (typeof window === 'undefined' || !window.visualViewport) {
    return () => {};
  }

  const viewport = window.visualViewport;
  const updateHeight = () => {
    document.documentElement.style.setProperty('--app-height', `${Math.round(viewport.height)}px`);
    if (window.scrollY !== 0) {
      window.scrollTo(0, 0);
    }
  };

  updateHeight();
  viewport.addEventListener('resize', updateHeight);
  viewport.addEventListener('scroll', updateHeight);

  return () => {
    viewport.removeEventListener('resize', updateHeight);
    viewport.removeEventListener('scroll', updateHeight);
  };
}
