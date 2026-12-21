import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

// base './' - чтобы сборка работала и в корне домена, и на GitHub Pages в /repo/
export default defineConfig({
  base: './',
  plugins: [vue(), tailwindcss()],
})
