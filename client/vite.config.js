
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),

    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.js',
      registerType: 'autoUpdate',

      injectManifest: {
        globPatterns: [
          '**/*.{js,css,html,ico,png,svg,webp,woff2}'
        ]
      },

      manifest: {
        name: "Let's Chat",
        short_name: "Let's Chat",
        description: 'Connect, chat and share with your friends.',
        theme_color: '#16a34a',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: '/lets-chat-icon-192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: '/lets-chat-icon.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ]
})
