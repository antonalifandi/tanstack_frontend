import { env } from '#/env'

export interface AuthUser {
  email: string
  name?: string | null
  role?: string | null
}

export interface AuthSession {
  token: string | null
  user: AuthUser
  issuedAt: string
}

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload extends LoginPayload {
  name: string
}

type JsonObject = Record<string, unknown>

export class AuthApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message)
    this.name = 'AuthApiError'
  }
}

export async function loginRequest(payload: LoginPayload) {
  const response = await fetch(buildAuthUrl('/api/auth/login'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(payload),
  })

  const data = await parseJsonResponse(response)

  if (!response.ok) {
    throw new AuthApiError(extractErrorMessage(data), response.status)
  }

  return createSession(data, {
    email: payload.email,
    role: null,
  })
}

export async function registerRequest(payload: RegisterPayload) {
  const response = await fetch(buildAuthUrl('/api/auth/register'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(payload),
  })

  const data = await parseJsonResponse(response)

  if (!response.ok) {
    throw new AuthApiError(extractErrorMessage(data), response.status)
  }
}

function buildAuthUrl(path: string) {
  return new URL(path, env.VITE_API_BASE_URL).toString()
}

async function parseJsonResponse(response: Response): Promise<unknown> {
  const rawText = await response.text()

  if (!rawText) {
    return null
  }

  try {
    return JSON.parse(rawText) as unknown
  } catch {
    return {
      message: rawText,
    }
  }
}

function createSession(payload: unknown, fallbackUser: AuthUser): AuthSession {
  const token = extractToken(payload)
  const user = extractUser(payload, fallbackUser)

  return {
    token,
    user,
    issuedAt: new Date().toISOString(),
  }
}

function extractErrorMessage(payload: unknown) {
  if (!isJsonObject(payload)) {
    return 'Request failed. Check backend response.'
  }

  const directMessage = pickFirstString(payload, [
    'message',
    'error',
    'detail',
    'title',
  ])

  if (directMessage) {
    return directMessage
  }

  const nested = findNestedObject(payload, ['data', 'result', 'errors'])

  if (nested) {
    const nestedMessage = pickFirstString(nested, [
      'message',
      'error',
      'detail',
      'title',
    ])

    if (nestedMessage) {
      return nestedMessage
    }
  }

  return 'Request failed. Check backend response.'
}

function extractToken(payload: unknown) {
  if (!isJsonObject(payload)) {
    return null
  }

  const directToken = pickFirstString(payload, [
    'token',
    'accessToken',
    'access_token',
    'jwt',
    'idToken',
    'id_token',
  ])

  if (directToken) {
    return directToken
  }

  const nested = findNestedObject(payload, ['data', 'result', 'session'])

  if (!nested) {
    return null
  }

  return pickFirstString(nested, [
    'token',
    'accessToken',
    'access_token',
    'jwt',
    'idToken',
    'id_token',
  ])
}

function extractUser(payload: unknown, fallbackUser: AuthUser): AuthUser {
  if (!isJsonObject(payload)) {
    return fallbackUser
  }

  const userObject = findNestedObject(payload, ['user', 'data', 'result', 'profile'])

  if (!userObject) {
    return {
      email: pickFirstString(payload, ['email']) ?? fallbackUser.email,
      name: pickFirstString(payload, ['name']) ?? fallbackUser.name,
      role:
        pickFirstString(payload, ['role', 'userRole', 'user_role', 'type']) ??
        fallbackUser.role ??
        null,
    }
  }

  return {
    email:
      pickFirstString(userObject, ['email']) ??
      pickFirstString(payload, ['email']) ??
      fallbackUser.email,
    name:
      pickFirstString(userObject, ['name', 'fullName', 'username']) ??
      pickFirstString(payload, ['name']) ??
      fallbackUser.name,
    role:
      pickFirstString(userObject, ['role', 'userRole', 'user_role', 'type']) ??
      pickFirstString(payload, ['role', 'userRole', 'user_role', 'type']) ??
      fallbackUser.role ??
      null,
  }
}

function findNestedObject(payload: JsonObject, keys: string[]) {
  for (const key of keys) {
    const value = payload[key]

    if (isJsonObject(value)) {
      return value
    }
  }

  return null
}

function pickFirstString(payload: JsonObject, keys: string[]) {
  for (const key of keys) {
    const value = payload[key]

    if (typeof value === 'string' && value.trim().length > 0) {
      return value
    }
  }

  return null
}

function isJsonObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}