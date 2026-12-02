import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react'

const AuthContext = createContext(null)

const TOKEN_KEY = 'khoividev_token'
const USER_KEY = 'khoividev_user'

const UNAVAILABLE_STATUS = new Set([404, 405, 501, 502, 503])
const DEMO_AUTH = String(import.meta.env.VITE_DEMO_AUTH || '').toLowerCase() === 'true'

function demoUnavailableError() {
  const error = new Error('Auth backend unavailable')
  error.code = 'AUTH_UNAVAILABLE'
  return error
}

async function postAuth(path, body) {
  let res
  try {
    res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    return null
  }

  const contentType = res.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) return null

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    if (UNAVAILABLE_STATUS.has(res.status) && !data?.message) return null
    if (!data) return null
    throw new Error(data.message || 'Request failed')
  }
  return data
}

function createLocalUser(name, email) {
  const safeEmail = String(email || '').trim().toLowerCase()
  const safeName = name && name !== safeEmail ? name : safeEmail.split('@')[0] || 'User'
  return {
    id: `local_${encodeURIComponent(safeEmail)}`,
    name: safeName,
    email: safeEmail,
    role: safeEmail.startsWith('admin') ? 'admin' : 'user',
    credits: 10,
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [initialized, setInitialized] = useState(false)

  useEffect(() => {
    try {
      const storedToken = localStorage.getItem(TOKEN_KEY)
      const storedUser = localStorage.getItem(USER_KEY)
      if (storedToken && storedUser) {
        if (storedToken.startsWith('local_') && !DEMO_AUTH) {
          localStorage.removeItem(TOKEN_KEY)
          localStorage.removeItem(USER_KEY)
        } else {
          setToken(storedToken)
          setUser(JSON.parse(storedUser))
        }
      }
    } catch {
      // localStorage unavailable or parse error
    } finally {
      setInitialized(true)
    }
  }, [])

  const persistAuth = useCallback((newToken, newUser) => {
    try {
      localStorage.setItem(TOKEN_KEY, newToken)
      localStorage.setItem(USER_KEY, JSON.stringify(newUser))
    } catch {
      // localStorage unavailable
    }
    setToken(newToken)
    setUser(newUser)
  }, [])

  const clearAuth = useCallback(() => {
    try {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
    } catch {
      // localStorage unavailable
    }
    setToken(null)
    setUser(null)
  }, [])

  const login = useCallback(
    async (email, password) => {
      const data = await postAuth('/api/auth/login', { email, password })
      if (data?.token && data?.user) {
        persistAuth(data.token, data.user)
        return data.user
      }
      if (!DEMO_AUTH) throw demoUnavailableError()
      const localUser = createLocalUser(email, email)
      persistAuth(`local_${Date.now()}`, localUser)
      return localUser
    },
    [persistAuth]
  )

  const register = useCallback(
    async (name, email, password) => {
      const data = await postAuth('/api/auth/register', { name, email, password })
      if (data?.token && data?.user) {
        persistAuth(data.token, data.user)
        return data.user
      }
      if (!DEMO_AUTH) throw demoUnavailableError()
      const localUser = createLocalUser(name, email)
      persistAuth(`local_${Date.now()}`, localUser)
      return localUser
    },
    [persistAuth]
  )

  const loginWithGoogle = useCallback(
    async (credential) => {
      const data = await postAuth('/api/auth/google', { credential })
      if (data?.token && data?.user) {
        persistAuth(data.token, data.user)
        return data.user
      }
      throw demoUnavailableError()
    },
    [persistAuth]
  )

  const refreshUser = useCallback(async () => {
    if (!token || token.startsWith('local_')) return null
    try {
      const res = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.status === 401 || res.status === 403) {
        clearAuth()
        return null
      }
      if (!res.ok) return null
      const data = await res.json()
      if (data?.id) {
        persistAuth(token, data)
        return data
      }
    } catch {
      // Offline: keep the cached session.
    }
    return null
  }, [clearAuth, persistAuth, token])

  useEffect(() => {
    if (initialized && token) refreshUser()
  }, [initialized, token, refreshUser])

  const logout = useCallback(() => {
    clearAuth()
  }, [clearAuth])

  const updateUser = useCallback((updates) => {
    setUser((prev) => {
      if (!prev) return prev
      const updated = { ...prev, ...updates }
      try {
        localStorage.setItem(USER_KEY, JSON.stringify(updated))
      } catch {
        // localStorage unavailable
      }
      return updated
    })
  }, [])

  const value = useMemo(
    () => ({
      user,
      token,
      initialized,
      login,
      register,
      loginWithGoogle,
      refreshUser,
      logout,
      updateUser,
      isAuthenticated: !!user && !!token,
    }),
    [user, token, initialized, login, register, loginWithGoogle, refreshUser, logout, updateUser]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}

export default AuthContext
