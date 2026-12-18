import { CircleAlert, LoaderCircle } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getErrorMessage } from '@/core/http/api-error'
import { timeToMinutes } from '@/lib/clinic-time'
import { useUpdateSettings } from '../hooks/use-agenda'
import {
  MAX_APPOINTMENT_MINUTES,
  MIN_APPOINTMENT_MINUTES,
  type Professional,
  type WorkingHours,
} from '../model/agenda.types'
import { WEEKDAY_NAMES } from '../model/labels'

const EARLIEST = 7 * 60
const LATEST = 21 * 60
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/
const DURATION_OPTIONS = [45, 50, 60, 90]

interface DayState {
  enabled: boolean
  start: string
  end: string
}

function toDayState(hours: WorkingHours): Record<number, DayState> {
  const state: Record<number, DayState> = {}
  for (let weekday = 1; weekday <= 7; weekday++) {
    const day = hours[String(weekday)]
    state[weekday] = day
      ? { enabled: true, start: day.start, end: day.end }
      : { enabled: false, start: '10:00', end: '18:00' }
  }
  return state
}

/** Devuelve la lista de errores; vacía si todo está bien. Replica las reglas de la API. */
function validate(durationText: string, days: Record<number, DayState>): string[] {
  const errors: string[] = []
  const duration = Number(durationText)

  if (!Number.isInteger(duration) || durationText.trim() === '') {
    errors.push('La duración debe ser un número entero de minutos.')
  } else if (duration < MIN_APPOINTMENT_MINUTES) {
    errors.push(`La duración mínima de una cita es de ${MIN_APPOINTMENT_MINUTES} minutos.`)
  } else if (duration > MAX_APPOINTMENT_MINUTES) {
    errors.push(`La duración máxima de una cita es de ${MAX_APPOINTMENT_MINUTES} minutos.`)
  } else if (duration % 5 !== 0) {
    errors.push('La duración debe ser múltiplo de 5 minutos.')
  }

  for (let weekday = 1; weekday <= 7; weekday++) {
    const day = days[weekday]
    if (!day.enabled) continue
    const name = WEEKDAY_NAMES[weekday]

    if (!TIME_PATTERN.test(day.start) || !TIME_PATTERN.test(day.end)) {
      errors.push(`${name}: ingresa la hora de inicio y de término.`)
      continue
    }
    const start = timeToMinutes(day.start)
    const end = timeToMinutes(day.end)
    if (start % 5 !== 0 || end % 5 !== 0) errors.push(`${name}: las horas deben ser múltiplos de 5 minutos.`)
    else if (start < EARLIEST || end > LATEST)
      errors.push(`${name}: el horario debe estar entre las 07:00 y las 21:00.`)
    else if (end - start < MIN_APPOINTMENT_MINUTES) {
      errors.push(`${name}: debe durar al menos ${MIN_APPOINTMENT_MINUTES} minutos.`)
    }
  }
  return errors
}

/** Duración de las citas y horario de atención de un profesional. Usar con key={professional.id}. */
export function ProfessionalSettingsForm({ professional }: { professional: Professional }) {
  const update = useUpdateSettings(professional.id)
  const [duration, setDuration] = useState(String(professional.settings.appointmentDurationMinutes))
  const [days, setDays] = useState(() => toDayState(professional.settings.workingHours))
  const [errors, setErrors] = useState<string[]>([])

  function setDay(weekday: number, changes: Partial<DayState>) {
    setDays((current) => ({
      ...current,
      [weekday]: { ...current[weekday], ...changes },
    }))
  }

  function save() {
    const found = validate(duration, days)
    setErrors(found)
    if (found.length > 0) return

    const workingHours: WorkingHours = {}
    for (let weekday = 1; weekday <= 7; weekday++) {
      const day = days[weekday]
      workingHours[String(weekday)] = day.enabled ? { start: day.start, end: day.end } : null
    }
    update.mutate(
      { appointmentDurationMinutes: Number(duration), workingHours },
      {
        onSuccess: () => toast.success('Configuración guardada'),
        onError: (error) => toast.error(getErrorMessage(error, 'No se pudo guardar la configuración')),
      },
    )
  }

  return (
    <div className="grid gap-6">
      <div className="grid gap-2">
        <Label htmlFor="duration">Duración de cada cita (minutos)</Label>
        <div className="flex flex-wrap items-center gap-2">
          <Input
            id="duration"
            type="number"
            inputMode="numeric"
            className="w-28"
            min={MIN_APPOINTMENT_MINUTES}
            max={MAX_APPOINTMENT_MINUTES}
            step={5}
            value={duration}
            onChange={(event) => setDuration(event.target.value)}
          />
          {DURATION_OPTIONS.map((minutes) => (
            <Button
              key={minutes}
              type="button"
              size="sm"
              variant={duration === String(minutes) ? 'default' : 'outline'}
              onClick={() => setDuration(String(minutes))}
            >
              {minutes} min
            </Button>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          Mínimo {MIN_APPOINTMENT_MINUTES} minutos, en tramos de 5. Es la duración que se propone al agendar; en cada
          cita se puede cambiar.
        </p>
      </div>

      <div className="grid gap-3">
        <h3 className="text-sm font-medium">Horario de atención</h3>
        <ul className="grid gap-2">
          {[1, 2, 3, 4, 5, 6, 7].map((weekday) => {
            const day = days[weekday]
            return (
              <li
                key={weekday}
                className="grid grid-cols-[8rem_1fr] items-center gap-3 sm:grid-cols-[10rem_auto_auto_auto]"
              >
                <div className="flex items-center gap-2">
                  <Checkbox
                    id={`day-${weekday}`}
                    checked={day.enabled}
                    onCheckedChange={(value) => setDay(weekday, { enabled: value === true })}
                  />
                  <label htmlFor={`day-${weekday}`} className="text-sm font-medium">
                    {WEEKDAY_NAMES[weekday]}
                  </label>
                </div>
                {day.enabled ? (
                  <>
                    <Input
                      type="time"
                      step={300}
                      aria-label={`${WEEKDAY_NAMES[weekday]}: desde`}
                      className="w-32"
                      value={day.start}
                      onChange={(event) => setDay(weekday, { start: event.target.value })}
                    />
                    <span className="hidden text-sm text-muted-foreground sm:inline">a</span>
                    <Input
                      type="time"
                      step={300}
                      aria-label={`${WEEKDAY_NAMES[weekday]}: hasta`}
                      className="w-32"
                      value={day.end}
                      onChange={(event) => setDay(weekday, { end: event.target.value })}
                    />
                  </>
                ) : (
                  <span className="text-sm text-muted-foreground sm:col-span-3">Sin atención</span>
                )}
              </li>
            )
          })}
        </ul>
        <p className="text-sm text-muted-foreground">Por defecto: lunes a viernes, de 10:00 a 18:00.</p>
      </div>

      {errors.length > 0 && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>
            <ul className="list-disc pl-4">
              {errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      <Button className="justify-self-start" onClick={save} disabled={update.isPending}>
        {update.isPending && <LoaderCircle className="animate-spin" />}
        Guardar configuración
      </Button>
    </div>
  )
}
