import { env } from '#/env'

export interface UserRecord {
  id: string | number
  name?: string
  email?: string
  role?: string
  [key: string]: unknown
}

export interface UpsertUserPayload {
  name: string
  email: string
  role: string
  password?: string
}

type JsonObject = Record<string, unknown>

export class UsersApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message)
    this.name = 'UsersApiError'
  }
}

export async function listUsers(token?: string | null): Promise<UserRecord[]> {
  const response = await fetch(buildUsersUrl('/api/users'), {
    method: 'GET',
    headers: buildHeaders(token),
    credentials: 'include',
  })

  const data = await parseJsonResponse(response)

  if (!response.ok) {
    throw new UsersApiError(extractErrorMessage(data), response.status)
  }

  return extractUsers(data)
}

export async function createUser(
  payload: UpsertUserPayload,
  token?: string | null,
) {
  const response = await fetch(buildUsersUrl('/api/users'), {
    method: 'POST',
    headers: {
      ...buildHeaders(token),
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(payload),
  })

  const data = await parseJsonResponse(response)

  if (!response.ok) {
    throw new UsersApiError(extractErrorMessage(data), response.status)
  }
}

export async function updateUser(
  id: string | number,
  payload: UpsertUserPayload,
  token?: string | null,
) {
  const response = await fetch(buildUsersUrl(`/api/users/${id}`), {
    method: 'PUT',
    headers: {
      ...buildHeaders(token),
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(payload),
  })

  const data = await parseJsonResponse(response)

  if (!response.ok) {
    throw new UsersApiError(extractErrorMessage(data), response.status)
  }
}

export async function deleteUser(id: string | number, token?: string | null) {
  const response = await fetch(buildUsersUrl(`/api/users/${id}`), {
    method: 'DELETE',
    headers: buildHeaders(token),
    credentials: 'include',
  })

  const data = await parseJsonResponse(response)

  if (!response.ok) {
    throw new UsersApiError(extractErrorMessage(data), response.status)
  }
}

function buildUsersUrl(path: string) {
  return new URL(path, env.VITE_API_BASE_URL).toString()
}

function buildHeaders(token?: string | null): HeadersInit {
  if (!token) {
    return {}
  }

  return {
    Authorization: `Bearer ${token}`,
  }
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

function extractUsers(payload: unknown): UserRecord[] {
  if (Array.isArray(payload)) {
    return payload.filter(isJsonObject).map(normalizeUser)
  }

  if (!isJsonObject(payload)) {
    return []
  }

  const possibleArrays = [payload.data, payload.result, payload.users, payload.items]

  for (const entry of possibleArrays) {
    if (Array.isArray(entry)) {
      return entry.filter(isJsonObject).map(normalizeUser)
    }
  }

  return []
}

function normalizeUser(value: JsonObject): UserRecord {
  const id = (value.id ?? value.user_id ?? value.userId ?? value.uuid ?? value.email) as
    | string
    | number
    | undefined

  return {
    ...value,
    id: id ?? crypto.randomUUID(),
    name: typeof value.name === 'string' ? value.name : undefined,
    email: typeof value.email === 'string' ? value.email : undefined,
    role: normalizeRole(value),
  }
}

function normalizeRole(value: JsonObject): string | undefined {
  const directRole = [value.role, value.userRole, value.user_role, value.type].find(
    (entry) => typeof entry === 'string' && entry.trim().length > 0,
  )

  if (typeof directRole === 'string') {
    return directRole
  }

  const rolesValue = value.roles ?? value.authorities

  if (Array.isArray(rolesValue)) {
    const firstRole = rolesValue.find((entry) => typeof entry === 'string' && entry.trim().length > 0)

    if (typeof firstRole === 'string') {
      return firstRole
    }
  }

  return undefined
}

function extractErrorMessage(payload: unknown) {
  if (!isJsonObject(payload)) {
    return 'Users request failed.'
  }

  const keys = ['message', 'error', 'detail', 'title']

  for (const key of keys) {
    const value = payload[key]

    if (typeof value === 'string' && value.trim().length > 0) {
      return value
    }
  }

  return 'Users request failed.'
}

function isJsonObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}