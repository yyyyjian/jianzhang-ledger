import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';

const LIGHT_BG = '#FAF7F2';
const DARK_BG = '#161513';

async function applyStatusBarTheme(isDark: boolean): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    return;
  }
  try {
    await StatusBar.setOverlaysWebView({ overlay: false });
    await StatusBar.setBackgroundColor({ color: isDark ? DARK_BG : LIGHT_BG });
    await StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light });
  } catch {
    // Gracefully ignore when StatusBar plugin is unavailable.
  }
}

export function setupNativeChrome(): () => void {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return () => {};
  }

  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  void applyStatusBarTheme(mediaQuery.matches);

  const handleChange = (event: MediaQueryListEvent) => {
    void applyStatusBarTheme(event.matches);
  };

  mediaQuery.addEventListener('change', handleChange);
  return () => {
    mediaQuery.removeEventListener('change', handleChange);
  };
}
