import { Link } from 'react-router-dom'
import { AuthShell } from '@/components/auth-shell'
import { ForgotPasswordForm } from '@/features/auth'

export function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Recupera tu contraseña"
      description="Ingresa tu correo y te enviaremos un enlace para crear una contraseña nueva."
      footer={
        <Link to="/login" className="font-medium text-primary underline-offset-4 hover:underline">
          Volver a iniciar sesión
        </Link>
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  )
}
