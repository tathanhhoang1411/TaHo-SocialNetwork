import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  base: '/', // Change to absolute path for proper routing in production
  plugins: [vue()],
  build: {
    // Vite handles assets in 'public' and 'src/assets' automatically.
    // Specifying external rules for these can break the build by treating them as runtime modules.
  },
  server: {
    proxy: {
      '/api': {
        target: 'https://hoangapi.tryasp.net',
        changeOrigin: true
      },
      '/Uploads': {
        target: 'https://hoangapi.tryasp.net',
        changeOrigin: true
      },
      '/chatHub': {
        target: 'https://hoangapi.tryasp.net',
        ws: true,
        changeOrigin: true,
        timeout: 60000 // 60 seconds timeout for SignalR connection
      }
    }
  }
})
