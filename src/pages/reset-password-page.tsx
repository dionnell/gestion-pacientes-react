import { CircleAlert, CircleCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthShell } from '@/components/auth-shell'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { ResetPasswordForm } from '@/features/auth'

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [done, setDone] = useState(false)

  // El token llega en el fragmento (#token=...) del enlace del correo.
  const [token] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get('token'))

  // Una vez leído, se quita de la barra de direcciones y del historial.
  useEffect(() => {
    if (window.location.hash) navigate(location.pathname, { replace: true })
  }, [navigate, location.pathname])

  return (
    <AuthShell
      title="Crea una contraseña nueva"
      description="Elige una contraseña segura para tu cuenta."
      footer={
        <Link to="/login" className="font-medium text-primary underline-offset-4 hover:underline">
          Volver a iniciar sesión
        </Link>
      }
    >
      {done ? (
        <div className="grid gap-4">
          <Alert>
            <CircleCheck />
            <AlertTitle>Contraseña actualizada</AlertTitle>
            <AlertDescription>
              <p>Por seguridad, cerramos tus sesiones abiertas. Ingresa con tu contraseña nueva.</p>
            </AlertDescription>
          </Alert>
          <Button asChild>
            <Link to="/login">Ir a iniciar sesión</Link>
          </Button>
        </div>
      ) : token ? (
        <ResetPasswordForm token={token} onSuccess={() => setDone(true)} />
      ) : (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>
            <p>El enlace no es válido.</p>
            <Link to="/forgot-password" className="font-medium underline underline-offset-4">
              Solicita uno nuevo
            </Link>
          </AlertDescription>
        </Alert>
      )}
    </AuthShell>
  )
}
