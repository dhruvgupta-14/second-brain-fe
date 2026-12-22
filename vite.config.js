import { readFileSync } from 'node:fs';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// Serve the OCR files from this origin, on demand. Receipt photos stay in the browser.
function receiptAssets() {
  const assets = new Map([
    ['worker.min.js', 'tesseract.js/dist/worker.min.js'],
    ['eng.traineddata.gz', '@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz'],
    ...['tesseract-core-lstm.wasm.js', 'tesseract-core-simd-lstm.wasm.js'].map((file) => [file, 'tesseract.js-core/' + file]),
  ]);
  const read = (file) => readFileSync(new URL('./node_modules/' + file, import.meta.url));
  return {
    name: 'receipt-assets',
    configureServer(server) {
      server.middlewares.use('/ocr', (req, res, next) => {
        const file = assets.get(req.url.slice(1));
        if (!file) return next();
        res.setHeader('Content-Type', file.endsWith('.js') ? 'application/javascript' : 'application/octet-stream');
        res.end(read(file));
      });
    },
    generateBundle() {
      for (const [name, file] of assets)
        this.emitFile({ type: 'asset', fileName: 'ocr/' + name, source: read(file) });
    },
  };
}

export default defineConfig({
  plugins: [
    receiptAssets(),
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon-180x180.png', 'icon.svg'],
      manifest: {
        name: 'Second Brain',
        short_name: 'Brain',
        description: 'Your private space for today, saved links, goals, habits and journal.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#f7f4ee',
        theme_color: '#f7f4ee',
        categories: ['productivity', 'lifestyle'],
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        // Installed on Android, the app shows up in the Share menu: shared links open "Save to library".
        share_target: {
          action: '/share',
          method: 'GET',
          params: { title: 'title', text: 'text', url: 'url' },
        },
        shortcuts: [
          { name: 'Today', url: '/', icons: [{ src: 'pwa-192x192.png', sizes: '192x192' }] },
          { name: 'Library', url: '/library', icons: [{ src: 'pwa-192x192.png', sizes: '192x192' }] },
          { name: 'Save something', url: '/library?add=link', icons: [{ src: 'pwa-192x192.png', sizes: '192x192' }] },
        ],
      },
      workbox: {
        globIgnores: ['ocr/**'],
        importScripts: ['/notifications.js'],
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        navigateFallback: '/index.html',
        // Never serve API calls (private data) from the service worker.
        navigateFallbackDenylist: [/^\/api\//, /^\/vault(?:[/?]|$)/i],
        runtimeCaching: [
          {
            // Thumbnails from YouTube and Cloudinary: fast repeat loads, works offline for what you've seen.
            urlPattern: ({ url }) => ['i.ytimg.com', 'res.cloudinary.com'].includes(url.hostname),
            handler: 'CacheFirst',
            options: {
              cacheName: 'thumbnails',
              expiration: { maxEntries: 300, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      devOptions: { enabled: false },
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        // Libraries change rarely: a separate file stays cached across app updates.
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          vendor: ['@tanstack/react-query', 'sonner', 'clsx'],
        },
      },
    },
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    port: 5173,
    // The browser only talks to the Vite origin, so the session cookie stays first-party.
    proxy: { '/api': { target: 'http://localhost:4000' } },
  },
});
