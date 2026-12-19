import { useMemo, type MouseEvent } from 'react'
import { useNow } from '@/hooks/use-now'
import { cn } from '@/lib/utils'
import {
  formatClinicTime,
  formatDayNumber,
  formatWeekdayShort,
  isoWeekday,
  minutesToTime,
  timeToMinutes,
  toClinicMoment,
} from '@/lib/clinic-time'
import {
  GRID_END_MINUTE,
  GRID_HEIGHT_PX,
  GRID_START_MINUTE,
  HOUR_HEIGHT_PX,
  blockSegmentForDay,
  layoutEvents,
  minuteToPx,
  pxToMinute,
} from '../model/calendar-layout'
import type { Appointment, AppointmentStatus, TimeBlock, WorkingHours } from '../model/agenda.types'

const STATUS_STYLES: Record<AppointmentStatus, string> = {
  SCHEDULED: 'border-primary bg-primary/15 text-foreground hover:bg-primary/25',
  CONFIRMED: 'border-success bg-success/15 text-foreground hover:bg-success/25',
  COMPLETED: 'border-muted-foreground/40 bg-muted text-muted-foreground hover:bg-muted/80',
  CANCELLED: 'border-dashed border-muted-foreground/40 bg-transparent text-muted-foreground line-through',
  NO_SHOW: 'border-destructive bg-destructive/10 text-foreground hover:bg-destructive/20',
}

const HOURS = Array.from({ length: (GRID_END_MINUTE - GRID_START_MINUTE) / 60 }, (_, i) => GRID_START_MINUTE / 60 + i)
const COLUMNS = (count: number) => `3.5rem repeat(${count}, minmax(0, 1fr))`

interface CalendarGridProps {
  days: string[]
  appointments: Appointment[]
  blocks: TimeBlock[]
  /** Horario del profesional elegido: lo que queda fuera se ve sombreado. */
  workingHours?: WorkingHours
  /** Con varios profesionales a la vez, cada cita muestra el nombre del profesional. */
  showProfessional: boolean
  today: string
  onSlotSelect: (date: string, time: string) => void
  onAppointmentSelect: (appointment: Appointment) => void
  onBlockSelect: (block: TimeBlock) => void
}

export function CalendarGrid({
  days,
  appointments,
  blocks,
  workingHours,
  showProfessional,
  today,
  onSlotSelect,
  onAppointmentSelect,
  onBlockSelect,
}: CalendarGridProps) {
  const nowMinutes = toClinicMoment(useNow().toISOString())

  return (
    <div className="overflow-x-auto rounded-lg border bg-card">
      <div style={{ minWidth: days.length > 1 ? 760 : undefined }}>
        <div className="grid border-b" style={{ gridTemplateColumns: COLUMNS(days.length) }}>
          <div />
          {days.map((day) => (
            <div
              key={day}
              className={cn(
                'border-l px-2 py-2 text-center text-sm',
                day === today ? 'font-semibold text-primary' : 'text-muted-foreground',
              )}
            >
              <span className="capitalize">{formatWeekdayShort(day)}</span>{' '}
              <span className={cn(day === today && 'rounded-full bg-primary px-1.5 py-0.5 text-primary-foreground')}>
                {formatDayNumber(day)}
              </span>
            </div>
          ))}
        </div>

        <div className="grid" style={{ gridTemplateColumns: COLUMNS(days.length) }}>
          <div className="relative" style={{ height: GRID_HEIGHT_PX }} aria-hidden>
            {HOURS.map((hour) => (
              <span
                key={hour}
                className="absolute right-2 -translate-y-1/2 text-xs text-muted-foreground"
                style={{ top: minuteToPx(hour * 60) }}
              >
                {hour !== GRID_START_MINUTE / 60 && minutesToTime(hour * 60)}
              </span>
            ))}
          </div>

          {days.map((day) => (
            <DayColumn
              key={day}
              day={day}
              appointments={appointments.filter((a) => toClinicMoment(a.startsAt).date === day)}
              blocks={blocks}
              workingHours={workingHours}
              showProfessional={showProfessional}
              today={today}
              nowMinutes={nowMinutes.minutes}
              onSlotSelect={onSlotSelect}
              onAppointmentSelect={onAppointmentSelect}
              onBlockSelect={onBlockSelect}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

interface DayColumnProps extends Pick<
  CalendarGridProps,
  'blocks' | 'workingHours' | 'showProfessional' | 'onSlotSelect' | 'onAppointmentSelect' | 'onBlockSelect'
> {
  day: string
  appointments: Appointment[]
  today: string
  /** Minutos transcurridos hoy en hora de Chile */
  nowMinutes: number
}

function DayColumn({
  day,
  appointments,
  blocks,
  workingHours,
  showProfessional,
  today,
  nowMinutes,
  onSlotSelect,
  onAppointmentSelect,
  onBlockSelect,
}: DayColumnProps) {
  const placed = useMemo(
    () =>
      layoutEvents(
        appointments.map((item) => ({
          item,
          start: toClinicMoment(item.startsAt).minutes,
          end: toClinicMoment(item.endsAt).minutes,
        })),
      ),
    [appointments],
  )

  const hours = workingHours?.[String(isoWeekday(day))]
  const workStart = hours ? timeToMinutes(hours.start) : null
  const workEnd = hours ? timeToMinutes(hours.end) : null

  function handleSlotClick(event: MouseEvent<HTMLDivElement>) {
    const offsetY = event.clientY - event.currentTarget.getBoundingClientRect().top
    onSlotSelect(day, minutesToTime(pxToMinute(offsetY)))
  }

  return (
    // La grilla se maneja con el mouse; con teclado se usa el botón "Nueva cita".
    <div
      className="relative cursor-pointer border-l"
      style={{ height: GRID_HEIGHT_PX }}
      onClick={handleSlotClick}
      role="presentation"
    >
      {HOURS.map((hour) => (
        <div
          key={hour}
          className="pointer-events-none absolute inset-x-0 border-t border-border/60"
          style={{ top: minuteToPx(hour * 60), height: HOUR_HEIGHT_PX }}
        />
      ))}

      {/* Lo que ya pasó no se puede agendar */}
      {day <= today && (
        <div
          className="pointer-events-none absolute inset-x-0 top-0 bg-muted/50"
          style={{
            height: Math.max(0, minuteToPx(Math.min(day < today ? GRID_END_MINUTE : nowMinutes, GRID_END_MINUTE))),
          }}
        />
      )}

      {/* Fuera del horario de atención */}
      {workingHours && (
        <>
          {workStart === null || workEnd === null ? (
            <div className="pointer-events-none absolute inset-0 bg-muted/70" />
          ) : (
            <>
              <div
                className="pointer-events-none absolute inset-x-0 top-0 bg-muted/70"
                style={{ height: Math.max(0, minuteToPx(workStart)) }}
              />
              <div
                className="pointer-events-none absolute inset-x-0 bg-muted/70"
                style={{ top: minuteToPx(workEnd), bottom: 0 }}
              />
            </>
          )}
        </>
      )}

      {blocks.map((block) => {
        const segment = blockSegmentForDay(block, day)
        if (!segment) return null
        const top = minuteToPx(Math.max(segment.start, GRID_START_MINUTE))
        const bottom = minuteToPx(Math.min(segment.end, GRID_END_MINUTE))
        if (bottom <= top) return null
        return (
          <button
            key={block.id}
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              onBlockSelect(block)
            }}
            className="absolute inset-x-0 overflow-hidden border-y border-dashed border-muted-foreground/50 bg-[repeating-linear-gradient(135deg,transparent_0_6px,var(--border)_6px_8px)] px-1 text-left text-xs text-muted-foreground hover:bg-accent/50"
            style={{ top, height: bottom - top }}
            title={block.reason}
          >
            <span className="rounded bg-card/80 px-1 font-medium">{block.reason}</span>
            {block.professionalName && <span className="ml-1 hidden sm:inline">· {block.professionalName}</span>}
          </button>
        )
      })}

      {placed.map(({ item, start, end, lane, lanes }) => {
        const top = minuteToPx(Math.max(start, GRID_START_MINUTE))
        const height = Math.max(minuteToPx(Math.min(end, GRID_END_MINUTE)) - top, 22)
        return (
          <button
            key={item.id}
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              onAppointmentSelect(item)
            }}
            className={cn(
              'absolute overflow-hidden rounded-md border-l-4 px-1.5 py-0.5 text-left text-xs shadow-xs transition-colors',
              STATUS_STYLES[item.status],
            )}
            style={{
              top,
              height,
              left: `calc(${(lane / lanes) * 100}% + 2px)`,
              width: `calc(${100 / lanes}% - 4px)`,
            }}
          >
            <span className="block truncate font-medium">
              {formatClinicTime(item.startsAt)} {item.patient.lastName}, {item.patient.firstName}
            </span>
            {showProfessional && (
              <span className="block truncate text-muted-foreground">
                {item.professional.firstName} {item.professional.lastName}
              </span>
            )}
          </button>
        )
      })}

      {day === today && nowMinutes >= GRID_START_MINUTE && nowMinutes <= GRID_END_MINUTE && (
        <div
          className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-destructive"
          style={{ top: minuteToPx(nowMinutes) }}
        />
      )}
    </div>
  )
}
