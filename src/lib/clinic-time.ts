/**
 * Hora de la consulta. El servidor guarda las fechas en UTC; aquí se muestran
 * siempre en hora de Chile (America/Santiago), sin importar la zona del computador.
 * Las fechas "de calendario" (YYYY-MM-DD) se manejan como texto y se suman con
 * aritmética de calendario, para no tener desfases por el cambio de horario.
 */
export const CLINIC_TIME_ZONE = 'America/Santiago'

const partsFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: CLINIC_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

export interface ClinicMoment {
  /** YYYY-MM-DD en hora de Chile */
  date: string
  /** Minutos desde la medianoche */
  minutes: number
}

export function toClinicMoment(iso: string): ClinicMoment {
  const parts: Record<string, string> = {}
  for (const part of partsFormatter.formatToParts(new Date(iso))) parts[part.type] = part.value
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  }
}

export function todayInClinic(now: Date = new Date()): string {
  return toClinicMoment(now.toISOString()).date
}

export function addDays(date: string, days: number): string {
  const value = new Date(`${date}T00:00:00Z`)
  value.setUTCDate(value.getUTCDate() + days)
  return value.toISOString().slice(0, 10)
}

/** 1 = lunes ... 7 = domingo */
export function isoWeekday(date: string): number {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay()
  return day === 0 ? 7 : day
}

export function startOfWeek(date: string): string {
  return addDays(date, -(isoWeekday(date) - 1))
}

export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

export function minutesToTime(minutes: number): string {
  const hh = String(Math.floor(minutes / 60)).padStart(2, '0')
  const mm = String(minutes % 60).padStart(2, '0')
  return `${hh}:${mm}`
}

export function formatClinicTime(iso: string): string {
  return minutesToTime(toClinicMoment(iso).minutes)
}

const dayLongFormatter = new Intl.DateTimeFormat('es-CL', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
})
const dayShortFormatter = new Intl.DateTimeFormat('es-CL', {
  weekday: 'short',
  timeZone: 'UTC',
})
const monthYearFormatter = new Intl.DateTimeFormat('es-CL', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})
const dayMonthFormatter = new Intl.DateTimeFormat('es-CL', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})

const atNoonUtc = (date: string) => new Date(`${date}T12:00:00Z`)

/** "jueves, 17 de diciembre" */
export function formatDayLong(date: string): string {
  return dayLongFormatter.format(atNoonUtc(date))
}

/** "lun" */
export function formatWeekdayShort(date: string): string {
  return dayShortFormatter.format(atNoonUtc(date)).replace('.', '')
}

export function formatDayNumber(date: string): string {
  return String(Number(date.slice(8, 10)))
}

export function formatMonthYear(date: string): string {
  return monthYearFormatter.format(atNoonUtc(date))
}

export function formatDayMonth(date: string): string {
  return dayMonthFormatter.format(atNoonUtc(date))
}

/** ¿Esa fecha y hora (de Chile) ya pasaron o son justo ahora? Una cita debe ser posterior al momento actual. */
export function isNotAfterNow(date: string, time: string, now: Date = new Date()): boolean {
  const current = toClinicMoment(now.toISOString())
  return date < current.date || (date === current.date && timeToMinutes(time) <= current.minutes)
}

/**
 * Hora que se propone al abrir "Nueva cita": las 10:00 y, si la fecha es hoy,
 * el próximo cuarto de hora posterior a ahora (para que no quede en el pasado).
 */
export function suggestedStartTime(date: string, now: Date = new Date()): string {
  const current = toClinicMoment(now.toISOString())
  if (date !== current.date) return '10:00'

  const next = (Math.floor(current.minutes / 15) + 1) * 15
  return next > 20 * 60 ? '10:00' : minutesToTime(Math.max(next, 10 * 60))
}
