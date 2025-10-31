import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { LoginPage } from '@pages/Login'
import { AdminDashboard } from '@pages/AdminDashboard'
import { ManagerDashboard } from '@pages/ManagerDashboard'
import { ClientDashboard } from '@pages/ClientDashboard'
import { SupportDashboard } from '@pages/SupportDashboard'
import { ProtectedRoute, RoleRoute } from './guards'
import { useSelector } from 'react-redux'
import type { RootState } from '@app/providers/store/store'
import { Layout } from '@widgets/Layout'

export function AppRouter() {
  function RootRedirect() {
    const { initialized, status, user } = useSelector((s: RootState) => s.auth)
    if (!initialized || status === 'loading') return null
    if (user) {
      return <Navigate to={user.role === 'company_admin' ? '/admin' : user.role === 'manager' ? '/manager' : user.role === 'client' ? '/client' : '/support'} replace />
    }
    return <Navigate to="/login" replace />
  }
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route
              path="/admin"
              element={<RoleRoute allow={["company_admin"]}><AdminDashboard /></RoleRoute>}
            />
            <Route
              path="/manager"
              element={<RoleRoute allow={["manager"]}><ManagerDashboard /></RoleRoute>}
            />
            <Route
              path="/client"
              element={<RoleRoute allow={["client"]}><ClientDashboard /></RoleRoute>}
            />
            <Route
              path="/support"
              element={<RoleRoute allow={["support"]}><SupportDashboard /></RoleRoute>}
            />
          </Route>
        </Route>
        <Route path="/" element={<RootRedirect />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}


