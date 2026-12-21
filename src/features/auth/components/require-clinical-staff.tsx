import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/use-auth'

/** Solo para profesionales de la salud (usuarios con profesión). La API vuelve a validarlo. */
export function RequireClinicalStaff() {
  const { user } = useAuth()

  if (!user?.profession) return <Navigate to="/" replace />
  return <Outlet />
}
