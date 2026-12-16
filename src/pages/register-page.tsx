import { Link, Navigate } from 'react-router-dom'
import { AuthShell } from '@/components/auth-shell'
import { RegisterForm, useAuth } from '@/features/auth'

export function RegisterPage() {
  const { status } = useAuth()
  if (status === 'authenticated') return <Navigate to="/" replace />

  return (
    <AuthShell
      title="Crea tu consulta"
      description="Serás el administrador. Después podrás agregar profesionales y secretaría."
      footer={
        <span>
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="font-medium text-primary underline-offset-4 hover:underline">
            Inicia sesión
          </Link>
        </span>
      }
    >
      <RegisterForm />
    </AuthShell>
  )
}
