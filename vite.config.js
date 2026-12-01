import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [svelte()],
  build: {
    // The offline city list (data/cities.json, ~1.3 MB / ~470 KB gzipped) is its own
    // lazily-loaded chunk, only fetched once location is accepted.
    chunkSizeWarningLimit: 1500,
  },
})
