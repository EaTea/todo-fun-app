import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { VitePWA } from 'vite-plugin-pwa'

// Repo is served from https://eatea.github.io/todo-fun-app/, so production
// builds (and local previews of those builds) need every asset URL prefixed
// with the repo subpath. Plain `vite dev` stays at the site root so local
// tooling (Playwright, vitest) doesn't have to know about the GitHub Pages
// path — `command` is 'serve' for both `vite dev` and `vite preview`, so
// `isPreview` is what actually distinguishes "serving a production build"
// from "dev server".
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/todo-fun-app/' : '/',
  plugins: [
    svelte(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.png'],
      manifest: {
        name: 'Todo Fun App',
        short_name: 'Todo Fun',
        description: 'A local-only, offline-first todo list app.',
        theme_color: '#1f8a70',
        background_color: '#1f8a70',
        display: 'standalone',
        start_url: '.',
        scope: '.',
        icons: [
          {
            src: 'icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: 'icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Every route is a client-side hash route on the same index.html,
        // so precaching the shell is all that's needed for offline use —
        // there's no additional network data to cache.
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    globals: true,
    // tests/e2e holds Playwright specs (run via `npm run test:e2e`), which
    // Vitest's default include glob would otherwise also pick up and fail
    // to run under jsdom.
    include: ['tests/unit/**/*.test.ts'],
  },
}))
