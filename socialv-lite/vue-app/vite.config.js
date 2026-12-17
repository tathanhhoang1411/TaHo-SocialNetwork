import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  // const target = mode === 'development' ? 'http://localhost:5178' : 'https://hoangapi.tryasp.net';
  const target = 'https://hoangapi.tryasp.net';

  return {
    base: '/',
    plugins: [vue()],
    server: {
      proxy: {
        '/api': {
          target: target,
          changeOrigin: true
        },
        '/Uploads': {
          target: target,
          changeOrigin: true
        },
        '/chatHub': {
          target: target,
          ws: true,
          changeOrigin: true,
          timeout: 60000
        }
      }
    }
  }
})
