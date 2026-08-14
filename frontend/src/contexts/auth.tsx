import { createContext, useContext, useEffect, useState } from 'react'

import { authApi, type MePayload } from '@/api/auth'
import { clearToken, getToken, setToken, setUnauthorizedHandler } from '@/lib/token'

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

interface AuthContextValue {
  status: AuthStatus
  user: MePayload | null
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, displayName: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading')
  const [user, setUser] = useState<MePayload | null>(null)

  useEffect(() => {
    setUnauthorizedHandler(() => logout())

    const token = getToken()
    if (!token) {
      setStatus('unauthenticated')
      return
    }

    authApi
      .me()
      .then((me) => {
        setUser(me)
        setStatus('authenticated')
      })
      .catch(() => {
        clearToken()
        setStatus('unauthenticated')
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function login(email: string, password: string) {
    const payload = await authApi.login({ email, password })
    applyAuth(payload)
  }

  async function register(email: string, password: string, displayName: string) {
    const payload = await authApi.register({ email, password, displayName })
    applyAuth(payload)
  }

  function applyAuth(payload: { token: string; userId: string; email: string; displayName: string }) {
    setToken(payload.token)
    setUser({ id: payload.userId, email: payload.email, displayName: payload.displayName })
    setStatus('authenticated')
  }

  function logout() {
    clearToken()
    setUser(null)
    setStatus('unauthenticated')
  }

  return (
    <AuthContext.Provider value={{ status, user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}