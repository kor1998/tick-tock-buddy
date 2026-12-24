import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base './' lets the built site work from any path, including GitHub Pages project URLs.
export default defineConfig({
  base: './',
  plugins: [react()],
})
