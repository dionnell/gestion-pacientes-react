import { ArrowLeft, CircleAlert, Info } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { ApiError } from '@/core/http/api-error'
import { STATUS_BADGE_VARIANTS, STATUS_LABELS } from '@/features/agenda'
import { SessionForm, SessionNoteView, useSessionWorkspace } from '@/features/clinical'
import { formatClinicTime, formatDayLong, toClinicMoment } from '@/lib/clinic-time'

export function SessionPage() {
  const { id = '' } = useParams()
  const { data: workspace, isPending, error } = useSessionWorkspace(id)

  if (isPending) return <Skeleton className="h-96 w-full max-w-3xl" />
  if (error instanceof ApiError && error.status === 404) return <Navigate to="/agenda" replace />
  if (!workspace) {
    return (
      <Alert variant="destructive" className="max-w-3xl">
        <CircleAlert />
        <AlertDescription>No se pudo cargar la sesión.</AlertDescription>
      </Alert>
    )
  }

  const { appointment, note, canEdit, cannotEditReason } = workspace
  const status = appointment.status as keyof typeof STATUS_LABELS

  return (
    <div className="grid max-w-3xl gap-6">
      <Button asChild variant="ghost" size="sm" className="justify-self-start">
        <Link to={`/patients/${appointment.patient.id}`}>
          <ArrowLeft aria-hidden /> Ficha del paciente
        </Link>
      </Button>

      <div className="grid gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">
          Sesión de {appointment.patient.firstName} {appointment.patient.lastName}
        </h1>
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span className="capitalize">{formatDayLong(toClinicMoment(appointment.startsAt).date)}</span>
          <span>
            · {formatClinicTime(appointment.startsAt)} a {formatClinicTime(appointment.endsAt)}
          </span>
          <span>
            · con {appointment.professional.firstName} {appointment.professional.lastName}
          </span>
          <Badge variant={STATUS_BADGE_VARIANTS[status]}>{STATUS_LABELS[status]}</Badge>
        </div>
      </div>

      {canEdit ? (
        <SessionForm key={`${appointment.id}-${note?.updatedAt ?? 'nueva'}`} workspace={workspace} />
      ) : (
        <>
          <Alert>
            <Info />
            <AlertDescription>{cannotEditReason}</AlertDescription>
          </Alert>
          {note ? (
            <Card>
              <CardContent>
                <SessionNoteView note={note} />
              </CardContent>
            </Card>
          ) : (
            <p className="text-sm text-muted-foreground">Esta sesión aún no tiene registro.</p>
          )}
          {note && !note.isAuthor && (
            <p className="text-xs text-muted-foreground">
              La nota privada de esta sesión es solo de su autor ({note.authorName}).
            </p>
          )}
        </>
      )}
    </div>
  )
}
