const STORAGE_KEY = 'financeiro-token'

let unauthorizedHandler: (() => void) | null = null

/**
 * Registers a callback invoked when the API returns 401 for an
 * authenticated request (token expired/invalid).
 */
export function setUnauthorizedHandler(handler: () => void): void {
  unauthorizedHandler = handler
}

export function getToken(): string | null {
  return localStorage.getItem(STORAGE_KEY)
}

export function setToken(token: string): void {
  localStorage.setItem(STORAGE_KEY, token)
}

export function clearToken(): void {
  localStorage.removeItem(STORAGE_KEY)
}

export function notifyUnauthorized(): void {
  unauthorizedHandler?.()
}