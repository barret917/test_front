import { Navigate, Outlet } from 'react-router-dom'
import { useSelector } from 'react-redux'
import type { RootState } from '@app/providers/store/store'
import type { UserRole } from '@shared/config/roles'
import { roleStartPath } from '@shared/config/roles'

export function ProtectedRoute() {
  const { token, initialized, status } = useSelector((s: RootState) => s.auth)
  if (!initialized || status === 'loading') return null
  if (!token) return <Navigate to="/login" replace />
  return <Outlet />
}

export function RequireRoles(props: { allow: UserRole[]; children: React.ReactNode }) {
  const role = useSelector((s: RootState) => s.auth.user?.role)
  if (!role) return null
  if (!props.allow.includes(role)) return null
  return <>{props.children}</>
}

export function RoleRoute(props: { allow: UserRole[]; children: React.ReactNode }) {
  const { user, initialized, status } = useSelector((s: RootState) => s.auth)
  if (!initialized || status === 'loading') return null
  const role = user?.role
  if (!role) return <Navigate to="/login" replace />
  if (!props.allow.includes(role)) return <Navigate to={roleStartPath(role)} replace />
  return <>{props.children}</>
}


