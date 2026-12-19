import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' para que funcione en GitHub Pages (https://frankolascui.github.io/mates/)
export default defineConfig({
  base: './',
  plugins: [react()],
})
