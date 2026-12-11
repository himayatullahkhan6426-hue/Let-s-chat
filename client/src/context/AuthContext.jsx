
import { createContext, useContext, useEffect, useState } from 'react'

import api, { setAccessToken } from '../services/api'
import { connectSocket, disconnectSocket } from '../services/socket'
import { syncPendingMessages } from '../services/sync'

import {
  saveUser,
  getActiveUser,
  saveActiveUser,
  clearActiveUser
} from '../database/localStore'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    const restoreSession = async () => {
      try {
        const { data } = await api.post('/auth/refresh')

        if (!active) return

        setAccessToken(data.accessToken)
        connectSocket(data.accessToken)

        await saveUser(data.user)
        await saveActiveUser(data.user.id)

        if (active) {
          setUser(data.user)
          syncPendingMessages(data.user.id)
        }
      } catch (error) {
        setAccessToken(null)

        if (!active) return

        if (!error.response || !navigator.onLine) {
          const cachedUser = await getActiveUser()

          if (active && cachedUser) {
            setUser(cachedUser)
          }
        } else {
          await clearActiveUser()

          if (active) setUser(null)
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    const handleOnline = async () => {
      try {
        const { data } = await api.post('/auth/refresh')

        if (!active) return

        setAccessToken(data.accessToken)
        connectSocket(data.accessToken)

        await saveUser(data.user)
        await saveActiveUser(data.user.id)

        if (active) {
          setUser(data.user)
          await syncPendingMessages(data.user.id)
        }
      } catch (error) {
        console.error('Session refresh failed:', error)
      }
    }

    restoreSession()
    window.addEventListener('online', handleOnline)

    return () => {
      active = false
      window.removeEventListener('online', handleOnline)
    }
  }, [])

  const login = async (phone, password) => {
    const { data } = await api.post('/auth/login', {
      phone,
      password
    })

    setAccessToken(data.accessToken)
    connectSocket(data.accessToken)

    await saveUser(data.user)
    await saveActiveUser(data.user.id)

    setUser(data.user)

    await syncPendingMessages(data.user.id)

    return data.user
  }

  const register = async details => {
    const { data } = await api.post('/auth/register', details)

    setAccessToken(data.accessToken)
    connectSocket(data.accessToken)

    await saveUser(data.user)
    await saveActiveUser(data.user.id)

    setUser(data.user)

    await syncPendingMessages(data.user.id)

    return data.user
  }

  const logout = async () => {
    try {
      await api.post('/auth/logout')
    } finally {
      disconnectSocket()
      setAccessToken(null)

      await clearActiveUser()

      setUser(null)
    }
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, setUser }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
