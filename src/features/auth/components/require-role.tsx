import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/use-auth'
import type { UserRole } from '../model/auth.types'

/** Solo deja pasar a ciertos roles. (El backend vuelve a validar: esto es solo comodidad de interfaz.) */
export function RequireRole({ roles }: { roles: UserRole[] }) {
  const { user } = useAuth()

  if (!user || !roles.includes(user.role)) return <Navigate to="/" replace />
  return <Outlet />
}
