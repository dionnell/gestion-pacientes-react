import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { refreshSession, registerSessionRefresher } from '@/core/http/session-refresher'
import { tokenStore } from '@/core/http/token-store'
import { authApi } from '../api/auth.api'
import type { AuthResponse, LoginInput, RegisterInput, SessionUser } from '../model/auth.types'
import { AuthContext, type AuthContextValue, type AuthStatus } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<AuthStatus>('loading')
  const [user, setUser] = useState<SessionUser | null>(null)

  const startSession = useCallback((response: AuthResponse) => {
    tokenStore.set(response.accessToken)
    setUser(response.user)
    setStatus('authenticated')
  }, [])

  const endSession = useCallback(() => {
    tokenStore.set(null)
    setUser(null)
    setStatus('unauthenticated')
    queryClient.clear() // no dejar datos de la sesión anterior en memoria
  }, [queryClient])

  // Renueva la sesión con la cookie de refresh (al abrir la app y cuando vence el access token).
  useEffect(() => {
    registerSessionRefresher(async () => {
      try {
        const response = await authApi.refresh()
        startSession(response)
        return response.accessToken
      } catch {
        endSession()
        return null
      }
    })
    void refreshSession()
    return () => registerSessionRefresher(null)
  }, [startSession, endSession])

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      login: async (input: LoginInput) => startSession(await authApi.login(input)),
      register: async (input: RegisterInput) => startSession(await authApi.register(input)),
      logout: async () => {
        try {
          await authApi.logout()
        } finally {
          endSession()
        }
      },
    }),
    [status, user, startSession, endSession],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
