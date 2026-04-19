import { env } from '#/env'

const AUTH_TOKEN_COOKIE_KEY = env.VITE_AUTH_TOKEN_COOKIE_KEY

export function hasAuthTokenCookie() {
  if (typeof document === 'undefined') {
    return true
  }

  const prefix = `${AUTH_TOKEN_COOKIE_KEY}=`
  const parts = document.cookie.split(';')

  for (const part of parts) {
    const cookie = part.trim()

    if (cookie.startsWith(prefix) && isValidTokenValue(cookie.slice(prefix.length))) {
      return true
    }
  }

  return false
}

function isValidTokenValue(value: unknown) {
  if (typeof value !== 'string') {
    return false
  }

  const normalized = decodeURIComponent(value).trim().toLowerCase()

  if (normalized.length === 0) {
    return false
  }

  if (normalized === 'undefined' || normalized === 'null') {
    return false
  }

  return true
}