import { LoaderCircle } from 'lucide-react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/use-auth'

/** Ruta privada: sin sesión redirige al login. */
export function RequireAuth() {
  const { status } = useAuth()

  if (status === 'loading') {
    return (
      <div className="flex min-h-svh items-center justify-center text-muted-foreground" role="status">
        <LoaderCircle className="size-5 animate-spin" aria-hidden />
        <span className="sr-only">Cargando…</span>
      </div>
    )
  }
  if (status === 'unauthenticated') return <Navigate to="/login" replace />
  return <Outlet />
}
