
import React from 'react'
import ReactDOM from 'react-dom/client'

import { registerSW } from 'virtual:pwa-register'

import App from './App'
import { ThemeProvider } from './context/ThemeContext'
import { AuthProvider } from './context/AuthContext'

import './styles/global.css'

// Register PWA service worker.
registerSW({
  immediate: true,
  onRegisteredSW(swUrl, registration) {
    console.log('Service Worker registered:', swUrl, registration)
  },
  onRegisterError(error) {
    console.error('Service Worker registration failed:', error)
  }
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </ThemeProvider>
  </React.StrictMode>
)
