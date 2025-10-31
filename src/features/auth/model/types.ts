import type { UserRole } from '@shared/config/roles'

export type AuthUser = {
  id: number
  name: string
  email: string
  role: UserRole
  organization: string
}

export type AuthState = {
  user: AuthUser | null
  token: string | null
  refreshToken: string | null
  expiresAt: number | null
  status: 'idle' | 'loading' | 'authenticated' | 'error'
  error: string | null
  initialized: boolean
}


