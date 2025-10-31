import type { UserRole } from '@shared/config/roles'

type User = {
  id: number
  name: string
  email: string
  role: UserRole
  organization: string
}

const USERS: Array<{ email: string; password: string; user: User }> = [
  { email: 'admin@test.com', password: 'admin123', user: { id: 1, name: 'Иван Админ', email: 'admin@test.com', role: 'company_admin', organization: 'ООО Компания' } },
  { email: 'manager@test.com', password: 'manager123', user: { id: 2, name: 'Мария Менеджер', email: 'manager@test.com', role: 'manager', organization: 'ООО Компания' } },
  { email: 'client@test.com', password: 'client123', user: { id: 3, name: 'Клиент Клиентов', email: 'client@test.com', role: 'client', organization: 'ООО Компания' } },
  { email: 'support@test.com', password: 'support123', user: { id: 4, name: 'Павел Поддержка', email: 'support@test.com', role: 'support', organization: 'ООО Компания' } },
]

function delay(ms: number) {
  return new Promise((res) => setTimeout(res, ms))
}

function sign(accessPayload: object, ttlMs: number) {
  const token = btoa(JSON.stringify({ ...accessPayload, iat: Date.now(), exp: Date.now() + ttlMs }))
  return token
}

function decode<T>(token: string): T | null {
  try {
    return JSON.parse(atob(token)) as T
  } catch {
    return null
  }
}

const ACCESS_TTL = 1000 * 60 * 5 // 5 минут
const REFRESH_TTL = 1000 * 60 * 60 * 24 // 1 день

export async function loginApi(params: { email: string; password: string }) {
  await delay(400)
  const rec = USERS.find((u) => u.email === params.email && u.password === params.password)
  if (!rec) {
    const error = new Error('Неверный логин или пароль')
    // @ts-expect-error add status
    error.status = 401
    throw error
  }
  const accessToken = sign({ sub: rec.user.id }, ACCESS_TTL)
  const refreshToken = sign({ sub: rec.user.id, kind: 'refresh' }, REFRESH_TTL)
  const expiresAt = Date.now() + ACCESS_TTL
  return { token: accessToken, refreshToken, expiresAt, user: rec.user }
}

export async function meApi(accessToken: string) {
  await delay(200)
  const payload = decode<{ sub: number; exp: number }>(accessToken)
  if (!payload || Date.now() >= payload.exp) {
    const e = new Error('Токен истёк')
    // @ts-expect-error add status
    e.status = 401
    throw e
  }
  const rec = USERS.find((u) => u.user.id === payload.sub)
  if (!rec) {
    const e = new Error('Пользователь не найден')
    // @ts-expect-error add status
    e.status = 404
    throw e
  }
  return { user: rec.user }
}

export async function refreshApi(refreshToken: string) {
  await delay(250)
  const payload = decode<{ sub: number; exp: number; kind?: string }>(refreshToken)
  if (!payload || payload.kind !== 'refresh' || Date.now() >= payload.exp) {
    const e = new Error('Рефреш токен недействителен')
    // @ts-expect-error add status
    e.status = 401
    throw e
  }
  const accessToken = sign({ sub: payload.sub }, ACCESS_TTL)
  const expiresAt = Date.now() + ACCESS_TTL
  return { token: accessToken, expiresAt }
}

export async function logoutApi() {
  await delay(100)
  return { ok: true }
}


