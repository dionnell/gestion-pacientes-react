import { Link, Navigate } from 'react-router-dom'
import { AuthShell } from '@/components/auth-shell'
import { LoginForm, useAuth } from '@/features/auth'

export function LoginPage() {
  const { status } = useAuth()
  if (status === 'authenticated') return <Navigate to="/" replace />

  return (
    <AuthShell
      title="Iniciar sesión"
      description="Ingresa a tu consulta."
      footer={
        <span>
          ¿Aún no tienes cuenta?{' '}
          <Link to="/register" className="font-medium text-primary underline-offset-4 hover:underline">
            Crea tu consulta
          </Link>
        </span>
      }
    >
      <LoginForm />
    </AuthShell>
  )
}
