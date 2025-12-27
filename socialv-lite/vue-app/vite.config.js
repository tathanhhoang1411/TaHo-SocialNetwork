import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  base: './', // Thêm dòng này
  plugins: [vue()],
  build: {
    // Vite handles assets in 'public' and 'src/assets' automatically.
    // Specifying external rules for these can break the build by treating them as runtime modules.
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5178',
        changeOrigin: true,
        secure: false
      },
      '/Uploads': {
        target: 'http://localhost:5178',
        changeOrigin: true,
        secure: false
      },
      '/chatHub': {
        target: 'http://localhost:5178',
        ws: true,
        changeOrigin: true,
        secure: false
      }
    }
  }
})
