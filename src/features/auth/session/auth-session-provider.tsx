import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { env } from '#/env'
import type { AuthSession } from '#/features/auth/api/auth-api'

const AUTH_TOKEN_COOKIE_KEY = env.VITE_AUTH_TOKEN_COOKIE_KEY

interface AuthSessionContextValue {
  isHydrated: boolean
  session: AuthSession | null
  setSession: (session: AuthSession) => void
  clearSession: () => void
}

const AuthSessionContext = createContext<AuthSessionContextValue | null>(null)

export function AuthSessionProvider({ children }: { children: React.ReactNode }) {
  const [session, setSessionState] = useState<AuthSession | null>(null)
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    const token = readCookie(AUTH_TOKEN_COOKIE_KEY)
    const roleFromToken = token ? readRoleFromToken(token) : null

    if (token) {
      // User profile should ideally come from /me endpoint; only token is persisted.
      setSessionState({
        token,
        user: {
          email: '',
          name: null,
          role: roleFromToken,
        },
        issuedAt: new Date().toISOString(),
      })
    }

    setIsHydrated(true)
  }, [])

  const value = useMemo<AuthSessionContextValue>(() => {
    return {
      isHydrated,
      session,
      setSession: (nextSession) => {
        setSessionState(nextSession)

        if (nextSession.token) {
          writeCookie(AUTH_TOKEN_COOKIE_KEY, nextSession.token)
        } else {
          deleteCookie(AUTH_TOKEN_COOKIE_KEY)
        }
      },
      clearSession: () => {
        setSessionState(null)
        deleteCookie(AUTH_TOKEN_COOKIE_KEY)
      },
    }
  }, [isHydrated, session])

  return (
    <AuthSessionContext.Provider value={value}>
      {children}
    </AuthSessionContext.Provider>
  )
}

export function useAuthSession() {
  const context = useContext(AuthSessionContext)

  if (!context) {
    throw new Error('useAuthSession must be used inside AuthSessionProvider')
  }

  return context
}

function readCookie(key: string) {
  const prefix = `${key}=`
  const parts = document.cookie.split(';')

  for (const part of parts) {
    const item = part.trim()

    if (item.startsWith(prefix)) {
      return decodeURIComponent(item.slice(prefix.length))
    }
  }

  return null
}

function writeCookie(key: string, value: string) {
  document.cookie = `${key}=${encodeURIComponent(value)}; Path=/; SameSite=Lax`
}

function deleteCookie(key: string) {
  document.cookie = `${key}=; Path=/; Max-Age=0; SameSite=Lax`
}

function readRoleFromToken(token: string): string | null {
  const parts = token.split('.')

  if (parts.length < 2) {
    return null
  }

  const payload = decodeJwtPart(parts[1])

  if (!payload || typeof payload !== 'object') {
    return null
  }

  const objectPayload = payload as Record<string, unknown>
  const directRole = pickFirstString(objectPayload, [
    'role',
    'roles',
    'userRole',
    'user_role',
    'http://schemas.microsoft.com/ws/2008/06/identity/claims/role',
  ])

  if (directRole) {
    return directRole
  }

  const rolesValue = objectPayload.roles ?? objectPayload.authorities

  if (Array.isArray(rolesValue)) {
    const firstRole = rolesValue.find((value) => typeof value === 'string')

    if (typeof firstRole === 'string') {
      return firstRole
    }
  }

  return null
}

function decodeJwtPart(input: string): unknown {
  try {
    const base64 = input.replace(/-/g, '+').replace(/_/g, '/')
    const padded = `${base64}${'='.repeat((4 - (base64.length % 4)) % 4)}`
    const decoded = atob(padded)
    return JSON.parse(decoded) as unknown
  } catch {
    return null
  }
}

function pickFirstString(payload: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = payload[key]

    if (typeof value === 'string' && value.trim().length > 0) {
      return value
    }
  }

  return null
}