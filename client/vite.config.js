import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path, { dirname } from 'path'

const __dirname = dirname(import.meta.filename)
const srcPath = (subpath) => path.resolve(__dirname, 'src', subpath)

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  const apiOrigin = env.VITE_API_ORIGIN || 'http://localhost:5000'

  const baseSecurityHeaders = {
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  }

  const devCsp = [
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ')

  const prodCsp = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: ${apiOrigin} https:`,
    `connect-src 'self' ${apiOrigin}`,
    'frame-src https://www.openstreetmap.org https://www.google.com',
    "font-src 'self' data:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ')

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
      headers: {
        ...baseSecurityHeaders,
        'Content-Security-Policy': devCsp,
      },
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
    preview: {
      port: 4173,
      headers: {
        ...baseSecurityHeaders,
        'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
        'Content-Security-Policy': prodCsp,
      },
    },
  }
})
