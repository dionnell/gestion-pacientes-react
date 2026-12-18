import { CalendarOff, ChevronLeft, ChevronRight, Plus, Settings } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { formatDayLong, formatDayMonth } from '@/lib/clinic-time'
import { cn } from '@/lib/utils'
import type { Professional } from '../model/agenda.types'

export type AgendaView = 'day' | 'week'
export const ALL_PROFESSIONALS = 'all'

interface AgendaToolbarProps {
  view: AgendaView
  from: string
  to: string
  professionals: Professional[]
  professionalFilter: string
  /** Un profesional no elige: solo ve su agenda. */
  lockedProfessional: boolean
  canConfigure: boolean
  showCancelled: boolean
  onViewChange: (view: AgendaView) => void
  onPrevious: () => void
  onNext: () => void
  onToday: () => void
  onProfessionalChange: (professionalId: string) => void
  onShowCancelledChange: (show: boolean) => void
  onNewAppointment: () => void
  onNewBlock: () => void
}

export function AgendaToolbar(props: AgendaToolbarProps) {
  const label =
    props.view === 'day'
      ? formatDayLong(props.from)
      : `${formatDayMonth(props.from)} – ${formatDayMonth(props.to)} de ${props.to.slice(0, 4)}`

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Agenda</h1>
          <p className="text-sm text-muted-foreground">Horas en hora de Chile.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {props.canConfigure && (
            <Button asChild variant="outline">
              <Link to="/agenda/settings">
                <Settings aria-hidden /> Horario y duración
              </Link>
            </Button>
          )}
          <Button variant="outline" onClick={props.onNewBlock}>
            <CalendarOff aria-hidden /> Bloquear horario
          </Button>
          <Button onClick={props.onNewAppointment}>
            <Plus aria-hidden /> Nueva cita
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" onClick={props.onPrevious} aria-label="Anterior">
            <ChevronLeft aria-hidden />
          </Button>
          <Button variant="outline" onClick={props.onToday}>
            Hoy
          </Button>
          <Button variant="outline" size="icon" onClick={props.onNext} aria-label="Siguiente">
            <ChevronRight aria-hidden />
          </Button>
        </div>
        <span className="min-w-0 flex-1 text-base font-medium capitalize sm:flex-none">{label}</span>

        <div className="ml-auto flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-md border p-0.5" role="group" aria-label="Vista">
            {(['day', 'week'] as const).map((view) => (
              <button
                key={view}
                type="button"
                aria-pressed={props.view === view}
                onClick={() => props.onViewChange(view)}
                className={cn(
                  'rounded px-3 py-1 text-sm font-medium transition-colors',
                  props.view === view
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {view === 'day' ? 'Día' : 'Semana'}
              </button>
            ))}
          </div>

          {!props.lockedProfessional && (
            <Select value={props.professionalFilter} onValueChange={props.onProfessionalChange}>
              <SelectTrigger className="w-52" aria-label="Profesional">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_PROFESSIONALS}>Todos los profesionales</SelectItem>
                {props.professionals.map((professional) => (
                  <SelectItem key={professional.id} value={professional.id}>
                    {professional.firstName} {professional.lastName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          <div className="flex items-center gap-2">
            <Checkbox
              id="show-cancelled"
              checked={props.showCancelled}
              onCheckedChange={(value) => props.onShowCancelledChange(value === true)}
            />
            <label htmlFor="show-cancelled" className="text-sm">
              Mostrar canceladas
            </label>
          </div>
        </div>
      </div>
    </div>
  )
}
