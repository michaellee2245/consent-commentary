import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [svelte()],
  // Pre-bundle the face-tracking library when the dev server starts. Otherwise Vite
  // only discovers it when a facial-analysis request is accepted, then stalls to
  // re-bundle and reloads the page mid-experience.
  optimizeDeps: {
    include: ['@mediapipe/tasks-vision'],
  },
  build: {
    // The offline city list (data/cities.json, ~1.3 MB / ~470 KB gzipped) is its own
    // lazily-loaded chunk, only fetched once location is accepted.
    chunkSizeWarningLimit: 1500,
  },
})
