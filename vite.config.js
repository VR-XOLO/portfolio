import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // The lazily loaded 3D scene chunk is ~1 MB (Three.js itself); it loads in
    // parallel with the intro, so it doesn't need to trigger a size warning.
    chunkSizeWarningLimit: 1100,
  },
})
