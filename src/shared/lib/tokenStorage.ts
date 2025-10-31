export type StorageKind = 'local' | 'session'

const ACCESS_KEY = 'access_token'
const REFRESH_KEY = 'refresh_token'
const EXPIRES_AT_KEY = 'access_expires_at'

function getStorage(kind: StorageKind) {
  return kind === 'local' ? window.localStorage : window.sessionStorage
}

export function saveTokens(params: { accessToken: string; refreshToken?: string; expiresAt: number; remember: boolean }) {
  const kind: StorageKind = params.remember ? 'local' : 'session'
  const s = getStorage(kind)
  s.setItem(ACCESS_KEY, params.accessToken)
  if (params.refreshToken) s.setItem(REFRESH_KEY, params.refreshToken)
  s.setItem(EXPIRES_AT_KEY, String(params.expiresAt))
}

export function readTokens(): { accessToken: string | null; refreshToken: string | null; expiresAt: number | null; kind: StorageKind | null } {
  const candidates: StorageKind[] = ['session', 'local']
  for (const kind of candidates) {
    const s = getStorage(kind)
    const accessToken = s.getItem(ACCESS_KEY)
    if (accessToken) {
      const refreshToken = s.getItem(REFRESH_KEY)
      const expiresAtStr = s.getItem(EXPIRES_AT_KEY)
      return { accessToken, refreshToken, expiresAt: expiresAtStr ? Number(expiresAtStr) : null, kind }
    }
  }
  return { accessToken: null, refreshToken: null, expiresAt: null, kind: null }
}

export function clearTokens() {
  ;(['local', 'session'] as const).forEach((kind) => {
    const s = getStorage(kind)
    s.removeItem(ACCESS_KEY)
    s.removeItem(REFRESH_KEY)
    s.removeItem(EXPIRES_AT_KEY)
  })
}

export function isAccessExpired(expiresAt: number | null) {
  if (!expiresAt) return true
  return Date.now() >= expiresAt
}


