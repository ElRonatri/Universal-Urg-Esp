/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { fileURLToPath, URL } from 'node:url'

const pwa = VitePWA({
  registerType: 'autoUpdate',
  includeAssets: ['icons/icono.svg'],
  manifest: {
    name: 'Urgencias Molina — apoyo clínico',
    short_name: 'Urgencias',
    description: 'Apoyo clínico offline para el Servicio de Urgencias. No reemplaza el criterio clínico.',
    lang: 'es-CL',
    start_url: './',
    scope: './',
    display: 'standalone',
    background_color: '#0f1419',
    theme_color: '#0f1419',
    icons: [
      { src: 'icons/icono-192.png', sizes: '192x192', type: 'image/png' },
      { src: 'icons/icono-512.png', sizes: '512x512', type: 'image/png' },
      { src: 'icons/icono-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  },
  workbox: {
    globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
    navigateFallback: 'index.html',
  },
})

// Modo 'escritorio' (app de Windows con Electron): rutas relativas y sin service worker.
export default defineConfig(({ mode }) => ({
  base: mode === 'escritorio' ? './' : undefined,
  plugins: [react(), ...(mode === 'escritorio' ? [] : [pwa])],
  build: mode === 'escritorio' ? { outDir: 'dist-escritorio' } : undefined,
  resolve: {
    alias: {
      '@pedmed': fileURLToPath(new URL('./vendor/pedmed/src', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test-setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts', 'indicaciones/web/**/*.test.js'],
  },
}))
