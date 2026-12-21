import { CalendarClock, CircleCheck, NotebookPen, UserX, XCircle } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getErrorMessage } from '@/core/http/api-error'
import { useNow } from '@/hooks/use-now'
import { formatClinicTime, formatDayLong, isNotAfterNow, toClinicMoment, todayInClinic } from '@/lib/clinic-time'
import { useCancelSeries, useRescheduleAppointment, useSetAppointmentStatus } from '../hooks/use-agenda'
import { STATUS_BADGE_VARIANTS, STATUS_LABELS } from '../model/labels'
import type { Appointment, AppointmentStatus } from '../model/agenda.types'

interface AppointmentDetailsDialogProps {
  appointment: Appointment | null
  /** false cuando el usuario solo puede ver (un profesional no gestiona la agenda de otro). */
  canManage: boolean
  /** Profesionales de la salud: pueden abrir la ficha de la sesión. */
  canViewSession: boolean
  onClose: () => void
}

export function AppointmentDetailsDialog({
  appointment,
  canManage,
  canViewSession,
  onClose,
}: AppointmentDetailsDialogProps) {
  return (
    <Dialog open={appointment !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        {appointment && (
          <Details appointment={appointment} canManage={canManage} canViewSession={canViewSession} onClose={onClose} />
        )}
      </DialogContent>
    </Dialog>
  )
}

function Details({
  appointment,
  canManage,
  canViewSession,
  onClose,
}: {
  appointment: Appointment
  canManage: boolean
  canViewSession: boolean
  onClose: () => void
}) {
  const setStatus = useSetAppointmentStatus()
  const reschedule = useRescheduleAppointment()
  const cancelSeries = useCancelSeries()
  const start = toClinicMoment(appointment.startsAt)
  const now = useNow()

  const [mode, setMode] = useState<'view' | 'reschedule' | 'cancel'>('view')
  const [date, setDate] = useState(start.date)
  const [time, setTime] = useState(formatClinicTime(appointment.startsAt))

  const isActive = appointment.status === 'SCHEDULED' || appointment.status === 'CONFIRMED'
  const hasStarted = new Date(appointment.startsAt) <= now
  const busy = setStatus.isPending || reschedule.isPending || cancelSeries.isPending

  function changeStatus(status: AppointmentStatus, message: string) {
    setStatus.mutate(
      { id: appointment.id, status },
      {
        onSuccess: () => {
          toast.success(message)
          onClose()
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    )
  }

  function submitReschedule() {
    reschedule.mutate(
      { id: appointment.id, date, time },
      {
        onSuccess: () => {
          toast.success('Cita reprogramada')
          onClose()
        },
        onError: (error) => toast.error(getErrorMessage(error, 'No se pudo reprogramar')),
      },
    )
  }

  function cancelFollowing() {
    cancelSeries.mutate(appointment.id, {
      onSuccess: ({ cancelled }) => {
        toast.success(`${cancelled} ${cancelled === 1 ? 'sesión cancelada' : 'sesiones canceladas'}`)
        onClose()
      },
      onError: (error) => toast.error(getErrorMessage(error)),
    })
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {appointment.patient.firstName} {appointment.patient.lastName}
        </DialogTitle>
        <DialogDescription>
          <span className="capitalize">{formatDayLong(start.date)}</span>, {formatClinicTime(appointment.startsAt)} a{' '}
          {formatClinicTime(appointment.endsAt)}
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Badge variant={STATUS_BADGE_VARIANTS[appointment.status]}>{STATUS_LABELS[appointment.status]}</Badge>
        <span className="text-muted-foreground">
          con {appointment.professional.firstName} {appointment.professional.lastName}
        </span>
        {appointment.recurrenceId && <Badge variant="outline">Sesión recurrente</Badge>}
      </div>

      {mode === 'reschedule' && (
        <div className="grid gap-3 rounded-lg border p-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="reschedule-date">Nueva fecha</Label>
              <Input
                id="reschedule-date"
                type="date"
                min={todayInClinic(now)}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="reschedule-time">Nueva hora</Label>
              <Input
                id="reschedule-time"
                type="time"
                step={300}
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
          </div>
          {date && time && isNotAfterNow(date, time, now) && (
            <p className="text-xs text-destructive">La nueva fecha y hora deben ser posteriores al momento actual.</p>
          )}
          <p className="text-xs text-muted-foreground">Al reprogramar, la cita vuelve a quedar como "Agendada".</p>
          <div className="flex gap-2">
            <Button onClick={submitReschedule} disabled={busy || !date || !time || isNotAfterNow(date, time, now)}>
              Guardar
            </Button>
            <Button variant="outline" onClick={() => setMode('view')}>
              Volver
            </Button>
          </div>
        </div>
      )}

      {mode === 'cancel' && (
        <div className="grid gap-3 rounded-lg border border-destructive/40 p-3">
          <p className="text-sm">
            {appointment.recurrenceId
              ? 'Elige qué cancelar. Las sesiones canceladas dejan el horario libre.'
              : '¿Cancelar esta cita? El horario quedará libre.'}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="destructive" disabled={busy} onClick={() => changeStatus('CANCELLED', 'Cita cancelada')}>
              Cancelar solo esta cita
            </Button>
            {appointment.recurrenceId && (
              <Button variant="destructive" disabled={busy} onClick={cancelFollowing}>
                Cancelar esta y las siguientes
              </Button>
            )}
            <Button variant="outline" onClick={() => setMode('view')}>
              Volver
            </Button>
          </div>
        </div>
      )}

      {mode === 'view' && canManage && isActive && (
        <div className="flex flex-wrap gap-2">
          {appointment.status === 'SCHEDULED' && (
            <Button disabled={busy} onClick={() => changeStatus('CONFIRMED', 'Cita confirmada')}>
              <CircleCheck aria-hidden /> Confirmar
            </Button>
          )}
          {hasStarted && (
            <>
              <Button
                variant="secondary"
                disabled={busy}
                onClick={() => changeStatus('COMPLETED', 'Cita marcada como realizada')}
              >
                <CircleCheck aria-hidden /> Realizada
              </Button>
              <Button
                variant="outline"
                disabled={busy}
                onClick={() => changeStatus('NO_SHOW', 'Inasistencia registrada')}
              >
                <UserX aria-hidden /> No asistió
              </Button>
            </>
          )}
          <Button variant="outline" onClick={() => setMode('reschedule')}>
            <CalendarClock aria-hidden /> Reprogramar
          </Button>
          <Button variant="outline" onClick={() => setMode('cancel')}>
            <XCircle aria-hidden /> Cancelar
          </Button>
        </div>
      )}

      {mode === 'view' && canManage && appointment.status === 'NO_SHOW' && (
        <div className="grid gap-2 rounded-lg border p-3">
          <p className="text-sm text-muted-foreground">
            Si el paciente sí asistió (por ejemplo, la cita pasó a "No asistió" automáticamente al terminar el día),
            puedes corregirlo.
          </p>
          <Button
            className="justify-self-start"
            variant="secondary"
            disabled={busy}
            onClick={() => changeStatus('COMPLETED', 'Cita marcada como realizada')}
          >
            <CircleCheck aria-hidden /> Marcar como realizada
          </Button>
        </div>
      )}

      {canViewSession && hasStarted && appointment.status !== 'CANCELLED' && (
        <Button asChild variant="secondary" className="justify-self-start">
          <Link to={`/appointments/${appointment.id}/session`}>
            <NotebookPen aria-hidden /> Ficha de la sesión
          </Link>
        </Button>
      )}

      <Button asChild variant="link" className="justify-self-start px-0">
        <Link to={`/patients/${appointment.patient.id}`}>Ver ficha del paciente</Link>
      </Button>
    </>
  )
}
