import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // Relative base so the build works both on localhost and on a GitHub Pages
  // project subpath (https://<user>.github.io/<repo>/).
  base: './',
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
  },
})
