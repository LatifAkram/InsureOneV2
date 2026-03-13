const BASE_URL = '/api/v1'

let accessToken: string | null = localStorage.getItem('accessToken')
let refreshToken: string | null = localStorage.getItem('refreshToken')
let isRefreshing = false
let refreshPromise: Promise<void> | null = null

export function setTokens(access: string, refresh: string) {
  accessToken = access
  refreshToken = refresh
  localStorage.setItem('accessToken', access)
  localStorage.setItem('refreshToken', refresh)
}

export function clearTokens() {
  accessToken = null
  refreshToken = null
  localStorage.removeItem('accessToken')
  localStorage.removeItem('refreshToken')
}

export function getAccessToken() {
  return accessToken
}

async function refreshAccessToken(): Promise<void> {
  if (!refreshToken) throw new Error('No refresh token')
  const res = await fetch(`${BASE_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  })
  if (!res.ok) {
    clearTokens()
    window.location.href = '/login'
    throw new Error('Refresh failed')
  }
  const data = await res.json()
  setTokens(data.accessToken, data.refreshToken)
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown
  ) {
    super(message)
  }
}

export async function api<T = unknown>(
  path: string,
  options: RequestInit & { skipAuth?: boolean } = {}
): Promise<T> {
  const { skipAuth, ...fetchOptions } = options
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(fetchOptions.headers as Record<string, string>),
  }

  if (!skipAuth && accessToken) {
    headers.Authorization = `Bearer ${accessToken}`
  }

  let res = await fetch(`${BASE_URL}${path}`, { ...fetchOptions, headers })

  // Handle 401 — try refresh
  if (res.status === 401 && !skipAuth && refreshToken) {
    if (!isRefreshing) {
      isRefreshing = true
      refreshPromise = refreshAccessToken().finally(() => {
        isRefreshing = false
        refreshPromise = null
      })
    }
    await refreshPromise
    headers.Authorization = `Bearer ${accessToken}`
    res = await fetch(`${BASE_URL}${path}`, { ...fetchOptions, headers })
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new ApiError(res.status, body.message || res.statusText, body.details)
  }

  if (res.status === 204) return undefined as T
  return res.json()
}

export async function apiMultipart<T = unknown>(
  path: string,
  formData: FormData,
): Promise<T> {
  const headers: Record<string, string> = {}

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`
  }

  let res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers,
    body: formData,
  })

  if (res.status === 401 && refreshToken) {
    if (!isRefreshing) {
      isRefreshing = true
      refreshPromise = refreshAccessToken().finally(() => {
        isRefreshing = false
        refreshPromise = null
      })
    }
    await refreshPromise
    headers.Authorization = `Bearer ${accessToken}`
    res = await fetch(`${BASE_URL}${path}`, {
      method: 'POST',
      headers,
      body: formData,
    })
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new ApiError(res.status, body.message || res.statusText, body.details)
  }

  return res.json()
}

export async function apiDownload(path: string): Promise<Blob> {
  const headers: Record<string, string> = {}

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`
  }

  let res = await fetch(`${BASE_URL}${path}`, { headers })

  if (res.status === 401 && refreshToken) {
    if (!isRefreshing) {
      isRefreshing = true
      refreshPromise = refreshAccessToken().finally(() => {
        isRefreshing = false
        refreshPromise = null
      })
    }
    await refreshPromise
    headers.Authorization = `Bearer ${accessToken}`
    res = await fetch(`${BASE_URL}${path}`, { headers })
  }

  if (!res.ok) {
    throw new ApiError(res.status, res.statusText)
  }

  return res.blob()
}
