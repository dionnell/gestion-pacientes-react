import { TriangleAlert } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/features/auth'
import {
  ALL_PROFESSIONALS,
  AgendaToolbar,
  AppointmentDetailsDialog,
  AppointmentFormDialog,
  CalendarGrid,
  CreateTimeBlockDialog,
  TimeBlockDetailsDialog,
  useAgenda,
  useProfessionals,
  type AgendaView,
  type Appointment,
  type TimeBlock,
} from '@/features/agenda'
import { addDays, isNotAfterNow, startOfWeek, suggestedStartTime, todayInClinic } from '@/lib/clinic-time'

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function defaultView(): AgendaView {
  return window.matchMedia('(min-width: 768px)').matches ? 'week' : 'day'
}

export function AgendaPage() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const today = todayInClinic()

  // Fecha, vista y profesional viven en la URL: se pueden compartir y funcionan con "atrás".
  const rawDate = searchParams.get('date')
  const date = rawDate && DATE_PATTERN.test(rawDate) ? rawDate : today
  const view: AgendaView =
    searchParams.get('view') === 'day' ? 'day' : searchParams.get('view') === 'week' ? 'week' : defaultView()
  const isProfessionalUser = user?.role === 'PROFESSIONAL'
  const professionalFilter = isProfessionalUser
    ? (user?.id ?? ALL_PROFESSIONALS)
    : (searchParams.get('pro') ?? ALL_PROFESSIONALS)

  const update = useCallback(
    (changes: { date?: string; view?: AgendaView; pro?: string }) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current)
          if (changes.date !== undefined) next.set('date', changes.date)
          if (changes.view !== undefined) next.set('view', changes.view)
          if (changes.pro !== undefined) {
            if (changes.pro === ALL_PROFESSIONALS) next.delete('pro')
            else next.set('pro', changes.pro)
          }
          return next
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  const from = view === 'week' ? startOfWeek(date) : date
  const to = view === 'week' ? addDays(from, 6) : date
  const days = useMemo(() => Array.from({ length: view === 'week' ? 7 : 1 }, (_, i) => addDays(from, i)), [from, view])

  const professionalsQuery = useProfessionals()
  const professionals = useMemo(() => professionalsQuery.data ?? [], [professionalsQuery.data])
  const selectedProfessional = professionals.find((p) => p.id === professionalFilter)

  const agenda = useAgenda({ from, to }, professionalFilter === ALL_PROFESSIONALS ? undefined : professionalFilter)
  const [showCancelled, setShowCancelled] = useState(false)
  const appointments = useMemo(
    () => (agenda.data?.appointments ?? []).filter((a) => showCancelled || a.status !== 'CANCELLED'),
    [agenda.data, showCancelled],
  )

  const [newAppointment, setNewAppointment] = useState<{
    open: boolean
    date: string
    time: string
  }>({
    open: false,
    date: today,
    time: '10:00',
  })
  const [newBlockOpen, setNewBlockOpen] = useState(false)
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null)
  const [selectedBlock, setSelectedBlock] = useState<TimeBlock | null>(null)

  if (!user) return null

  const canManage = (appointment: Appointment) => !isProfessionalUser || appointment.professional.id === user.id
  const canDeleteBlock = (block: TimeBlock) =>
    block.professionalId === null ? !isProfessionalUser : !isProfessionalUser || block.professionalId === user.id

  const step = view === 'week' ? 7 : 1
  // Si todo lo que se ve ya pasó, se propone hoy.
  const startDay = days.find((day) => day >= today) ?? today
  const defaultProfessionalId = professionalFilter === ALL_PROFESSIONALS ? undefined : professionalFilter

  if (professionalsQuery.isSuccess && professionals.length === 0) {
    return (
      <div className="grid max-w-xl gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Agenda</h1>
        <Alert>
          <TriangleAlert />
          <AlertDescription>
            <p>Aún no hay profesionales en tu consulta, así que no se pueden agendar citas.</p>
            {user.role === 'ADMIN' && (
              <p>
                Agrega a un profesional en{' '}
                <Link to="/users" className="font-medium underline underline-offset-4">
                  Equipo
                </Link>
                , o crea tu cuenta indicando que atiendes pacientes.
              </p>
            )}
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="grid gap-4">
      <AgendaToolbar
        view={view}
        from={from}
        to={to}
        professionals={professionals}
        professionalFilter={professionalFilter}
        lockedProfessional={isProfessionalUser}
        canConfigure={user.role === 'ADMIN' || isProfessionalUser}
        showCancelled={showCancelled}
        onViewChange={(next) => update({ view: next })}
        onPrevious={() => update({ date: addDays(date, -step) })}
        onNext={() => update({ date: addDays(date, step) })}
        onToday={() => update({ date: today })}
        onProfessionalChange={(pro) => update({ pro })}
        onShowCancelledChange={setShowCancelled}
        onNewAppointment={() => setNewAppointment({ open: true, date: startDay, time: suggestedStartTime(startDay) })}
        onNewBlock={() => setNewBlockOpen(true)}
      />

      {agenda.isError && <p className="text-sm text-destructive">No se pudo cargar la agenda.</p>}
      {agenda.isPending ? (
        <Skeleton className="h-96 w-full" />
      ) : (
        <CalendarGrid
          days={days}
          appointments={appointments}
          blocks={agenda.data?.blocks ?? []}
          workingHours={selectedProfessional?.settings.workingHours}
          showProfessional={professionalFilter === ALL_PROFESSIONALS && professionals.length > 1}
          today={today}
          onSlotSelect={(slotDate, time) => {
            if (isNotAfterNow(slotDate, time)) {
              toast.info('No se puede agendar en una fecha y hora que ya pasó')
              return
            }
            setNewAppointment({ open: true, date: slotDate, time })
          }}
          onAppointmentSelect={setSelectedAppointment}
          onBlockSelect={setSelectedBlock}
        />
      )}

      <AppointmentFormDialog
        open={newAppointment.open}
        onOpenChange={(open) => setNewAppointment((current) => ({ ...current, open }))}
        professionals={professionals}
        defaultProfessionalId={defaultProfessionalId}
        lockedProfessionalId={isProfessionalUser ? user.id : undefined}
        defaultDate={newAppointment.date}
        defaultTime={newAppointment.time}
      />
      <CreateTimeBlockDialog
        open={newBlockOpen}
        onOpenChange={setNewBlockOpen}
        professionals={professionals}
        defaultProfessionalId={defaultProfessionalId}
        lockedProfessionalId={isProfessionalUser ? user.id : undefined}
        defaultDate={startDay}
      />
      <AppointmentDetailsDialog
        appointment={selectedAppointment}
        canManage={selectedAppointment ? canManage(selectedAppointment) : false}
        canViewSession={user.profession !== null}
        onClose={() => setSelectedAppointment(null)}
      />
      <TimeBlockDetailsDialog
        block={selectedBlock}
        canDelete={selectedBlock ? canDeleteBlock(selectedBlock) : false}
        onClose={() => setSelectedBlock(null)}
      />
    </div>
  )
}
