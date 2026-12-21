import { CalendarPlus, CircleCheck, NotebookPen, UserX } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { getErrorMessage } from '@/core/http/api-error'
import { useAuth } from '@/features/auth'
import { useNow } from '@/hooks/use-now'
import { formatClinicTime, formatDayLong, todayInClinic } from '@/lib/clinic-time'
import { useAgenda, useSetAppointmentStatus } from '../hooks/use-agenda'
import { STATUS_BADGE_VARIANTS, STATUS_LABELS } from '../model/labels'
import type { Appointment, AppointmentStatus } from '../model/agenda.types'

/** Citas del día de hoy (hora de Chile), con acciones rápidas. Se actualiza solo cada minuto. */
export function TodayAppointments() {
  const now = useNow()
  const today = todayInClinic(now)
  const { data, isPending, isError } = useAgenda({ from: today, to: today }, undefined, { refetchIntervalMs: 60_000 })
  const setStatus = useSetAppointmentStatus()
  const { user } = useAuth()
  const isClinical = user?.profession != null

  const all = data?.appointments ?? []
  const appointments = all.filter((a) => a.status !== 'CANCELLED')
  const cancelled = all.length - appointments.length
  const showProfessional = new Set(appointments.map((a) => a.professional.id)).size > 1

  const count = (status: AppointmentStatus) => appointments.filter((a) => a.status === status).length
  const pending = count('SCHEDULED')

  function change(appointment: Appointment, status: AppointmentStatus, message: string) {
    setStatus.mutate(
      { id: appointment.id, status },
      {
        onSuccess: () => toast.success(message),
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Citas de hoy</CardTitle>
        <CardDescription className="capitalize">{formatDayLong(today)}</CardDescription>
        <CardAction>
          <Button asChild variant="outline" size="sm">
            <Link to="/agenda">Ver agenda</Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="grid gap-4">
        {isPending && (
          <div className="grid gap-2">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        )}
        {isError && <p className="text-sm text-destructive">No se pudieron cargar las citas de hoy.</p>}

        {data && appointments.length === 0 && (
          <div className="grid justify-items-start gap-3 rounded-lg border border-dashed p-4">
            <p className="text-sm text-muted-foreground">
              {cancelled > 0 ? 'No quedan citas para hoy (hay canceladas).' : 'No hay citas agendadas para hoy.'}
            </p>
            <Button asChild size="sm">
              <Link to="/agenda">
                <CalendarPlus aria-hidden /> Ir a la agenda
              </Link>
            </Button>
          </div>
        )}

        {appointments.length > 0 && (
          <>
            <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span className="font-medium text-foreground">
                {appointments.length} {appointments.length === 1 ? 'cita' : 'citas'}
              </span>
              {pending > 0 && <Badge variant="default">{pending} por confirmar</Badge>}
              {count('CONFIRMED') > 0 && <Badge variant="success">{count('CONFIRMED')} confirmadas</Badge>}
              {count('COMPLETED') > 0 && <Badge variant="secondary">{count('COMPLETED')} realizadas</Badge>}
              {count('NO_SHOW') > 0 && <Badge variant="destructive">{count('NO_SHOW')} no asistió</Badge>}
            </p>

            <ul className="grid divide-y rounded-lg border">
              {appointments.map((appointment) => {
                const isActive = appointment.status === 'SCHEDULED' || appointment.status === 'CONFIRMED'
                const hasStarted = new Date(appointment.startsAt) <= now
                return (
                  <li key={appointment.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 p-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="w-24 shrink-0 text-sm font-medium tabular-nums">
                        {formatClinicTime(appointment.startsAt)} – {formatClinicTime(appointment.endsAt)}
                      </span>
                      <div className="min-w-0">
                        <Link
                          to={`/patients/${appointment.patient.id}`}
                          className="block truncate text-sm font-medium text-primary underline-offset-4 hover:underline"
                        >
                          {appointment.patient.lastName}, {appointment.patient.firstName}
                        </Link>
                        {showProfessional && (
                          <span className="block truncate text-xs text-muted-foreground">
                            {appointment.professional.firstName} {appointment.professional.lastName}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={STATUS_BADGE_VARIANTS[appointment.status]}>
                        {STATUS_LABELS[appointment.status]}
                      </Badge>
                      {appointment.status === 'SCHEDULED' && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={setStatus.isPending}
                          onClick={() => change(appointment, 'CONFIRMED', 'Cita confirmada')}
                        >
                          <CircleCheck aria-hidden /> Confirmar
                        </Button>
                      )}
                      {isActive && hasStarted && (
                        <>
                          <Button
                            size="sm"
                            variant="secondary"
                            disabled={setStatus.isPending}
                            onClick={() => change(appointment, 'COMPLETED', 'Cita marcada como realizada')}
                          >
                            Realizada
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={setStatus.isPending}
                            onClick={() => change(appointment, 'NO_SHOW', 'Inasistencia registrada')}
                          >
                            <UserX aria-hidden /> No asistió
                          </Button>
                        </>
                      )}
                      {isClinical && hasStarted && appointment.status !== 'CANCELLED' && (
                        <Button asChild size="sm" variant="ghost">
                          <Link to={`/appointments/${appointment.id}/session`}>
                            <NotebookPen aria-hidden /> Sesión
                          </Link>
                        </Button>
                      )}
                      {appointment.status === 'NO_SHOW' && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={setStatus.isPending}
                          onClick={() => change(appointment, 'COMPLETED', 'Cita marcada como realizada')}
                        >
                          Sí asistió
                        </Button>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </>
        )}

        <p className="text-xs text-muted-foreground">
          Al terminar el día, las citas que sigan como "Agendadas" (sin confirmar ni realizar) pasan automáticamente a
          "No asistió".
        </p>
      </CardContent>
    </Card>
  )
}
