// `npm run icons` regenerates every app icon (PWA, maskable, Apple touch, favicon) from public/icon.svg.
import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, padding: 0.1, resizeOptions: { background: '#5b4ae6' } },
    apple: { ...minimal2023Preset.apple, padding: 0.1, resizeOptions: { background: '#5b4ae6' } },
  },
  images: ['public/icon.svg'],
});
