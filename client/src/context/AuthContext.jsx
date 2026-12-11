
import { createContext, useContext, useEffect, useState } from 'react'
import api, { setAccessToken } from '../services/api'
import { connectSocket, disconnectSocket } from '../services/socket'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.post('/auth/refresh')
      .then(({ data }) => {
        setAccessToken(data.accessToken)
        connectSocket(data.accessToken)
        setUser(data.user)
      })
      .catch(() => {
        setAccessToken(null)
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  const login = async (phone, password) => {
    const { data } = await api.post('/auth/login', {
      phone,
      password
    })

    setAccessToken(data.accessToken)
    connectSocket(data.accessToken)
    setUser(data.user)

    return data.user
  }

  const register = async (details) => {
    const { data } = await api.post('/auth/register', details)

    setAccessToken(data.accessToken)
    connectSocket(data.accessToken)
    setUser(data.user)

    return data.user
  }

  const logout = async () => {
    try {
      await api.post('/auth/logout')
    } finally {
      disconnectSocket()
      setAccessToken(null)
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
