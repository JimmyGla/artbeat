/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'

// Stamped into the bundle so crash reports say which build they came from.
// Read from package.json rather than an env var: a version that has to be set
// by hand is a version that is silently wrong, and "which release broke this"
// is the first question any crash report has to answer.
const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf-8'))
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { API_LIST_CACHE, isCacheableListRequest, markFromCache, stampSavedAt } from './src/lib/swRules'

// https://vitejs.dev/config/
export default defineConfig({
  define: {
    'import.meta.env.VITE_APP_VERSION': JSON.stringify(version),
  },
  // Native builds load from the app bundle, so asset paths stay relative.
  // The web build (Cloudflare Pages sets CF_PAGES=1) needs absolute ones:
  // with './', opening /exhibition/123 directly would ask for
  // /exhibition/assets/index.js and get index.html back — a blank page.
  base: process.env.CF_PAGES ? '/' : './',
  plugins: [
    react(),
    // Web only: main.tsx registers /sw.js unless running inside Capacitor.
    // The manifest is public/manifest.webmanifest, linked from index.html.
    VitePWA({
      injectRegister: false,
      manifest:       false,
      // No skipWaiting: a new version takes over on the next launch, so an
      // open tab never loses the lazy-loaded page chunks it was built with.
      registerType:   'prompt',
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,webmanifest}'],
        // Only link-preview crawlers fetch it (R8); no need on every device.
        globIgnores:  ['og-default.png'],
        navigateFallback: 'index.html',
        navigateFallbackDenylist: [/^\/api\//],
        cleanupOutdatedCaches: true,
        // Map tiles are deliberately not here: OpenStreetMap's tile policy
        // forbids bulk caching, so they get only the browser's HTTP cache.
        runtimeCaching: [{
          urlPattern: isCacheableListRequest,
          handler:    'NetworkFirst',
          options: {
            cacheName:         API_LIST_CACHE,
            cacheableResponse: { statuses: [200] },
            expiration:        { maxEntries: 30, maxAgeSeconds: 14 * 24 * 60 * 60 },
            matchOptions:      { ignoreVary: true },
            plugins:           [{ cacheWillUpdate: stampSavedAt, cachedResponseWillBeUsed: markFromCache }],
          },
        }],
      },
    }),
  ],
  test: {
    // Pins the UI language to English for every test file (R14), whatever
    // the machine's locale: existing tests assert English text.
    setupFiles: ['./src/test/setup.ts'],
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
})
