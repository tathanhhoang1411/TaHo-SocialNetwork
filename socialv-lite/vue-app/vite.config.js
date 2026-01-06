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
        target: 'https://hoangapi.tryasp.net',
        changeOrigin: true,
        secure: false,
        followRedirects: true
      },
      '/Uploads': {
        target: 'https://hoangapi.tryasp.net',
        changeOrigin: true,
        secure: false,
        followRedirects: true
      },
      '/chatHub': {
        target: 'https://hoangapi.tryasp.net',
        ws: true,
        changeOrigin: true,
        secure: false,
        followRedirects: true
      }
    }
  }
})
