import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path, { dirname } from 'path'

const __dirname = dirname(import.meta.filename)
const srcPath = (subpath) => path.resolve(__dirname, 'src', subpath)

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  const apiOrigin = env.VITE_API_ORIGIN || 'http://localhost:5000'

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
        '@components': srcPath('components'),
        '@layout': srcPath('components/layout'),
        '@shared': srcPath('components/shared'),
        '@ui': srcPath('components/ui'),
        '@pages': srcPath('pages'),
        '@routes': srcPath('routes'),
        '@api': srcPath('api'),
        '@hooks': srcPath('hooks'),
        '@store': srcPath('store'),
        '@constants': srcPath('constants'),
        '@config': srcPath('config'),
        '@schemas': srcPath('schemas'),
        '@utils': srcPath('utils'),
        '@assets': srcPath('assets'),
        '@styles': srcPath('assets/styles'),
        '@context': srcPath('context'),
      },
    },
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: apiOrigin,
          changeOrigin: true,
        },
        '/uploads': {
          target: apiOrigin,
          changeOrigin: true,
        },
      },
    },
  }
})
