import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function collectDistFiles(dir: string, baseDir: string = dir): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectDistFiles(fullPath, baseDir));
    } else if (entry.name !== 'sw.js') {
      const rel = path.relative(baseDir, fullPath).split(path.sep).join('/');
      files.push(`./${rel}`);
    }
  }
  return files;
}

function offlineServiceWorkerPlugin(): Plugin {
  return {
    name: 'jianzhang-offline-sw',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      if (!fs.existsSync(distDir)) {
        return;
      }
      const assetFiles = collectDistFiles(distDir).sort();
      const precacheList = ['./', ...assetFiles];
      const hash = crypto
        .createHash('sha256')
        .update(precacheList.join('\n'))
        .digest('hex')
        .slice(0, 12);

      const swCode = `const CACHE_NAME = 'jianzhang-offline-${hash}';
const PRECACHE_URLS = ${JSON.stringify(precacheList, null, 2)};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') {
    return;
  }

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          return response;
        })
        .catch(() => caches.match('./index.html').then((cached) => cached || caches.match('./'))),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) {
        return cached;
      }
      return fetch(request).then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    }),
  );
});
`;

      fs.writeFileSync(path.join(distDir, 'sw.js'), swCode, 'utf8');
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), offlineServiceWorkerPlugin()],
  server: {
    host: true,
    port: 5173,
  },
});
