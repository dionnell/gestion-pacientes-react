import { addDays, isoWeekday } from '@/lib/clinic-time'
import type { RecurrenceInput } from './agenda.types'

/**
 * Vista previa de las fechas de una serie (misma regla que usa el servidor).
 * La primera es la fecha elegida; las siguientes siguen los días indicados
 * (o el mismo día de la semana si no se indica ninguno).
 */
export function previewOccurrenceDates(startDate: string, recurrence: RecurrenceInput): string[] {
  const startWeekday = isoWeekday(startDate)
  const weekdays = [...new Set(recurrence.weekdays.length > 0 ? recurrence.weekdays : [startWeekday])].sort(
    (a, b) => a - b,
  )
  const firstMonday = addDays(startDate, -(startWeekday - 1))
  const dates = [startDate]

  for (
    let week = 0;
    dates.length < recurrence.occurrences && week <= 104 * recurrence.everyWeeks;
    week += recurrence.everyWeeks
  ) {
    for (const weekday of weekdays) {
      const date = addDays(firstMonday, week * 7 + (weekday - 1))
      if (date <= startDate) continue
      dates.push(date)
      if (dates.length === recurrence.occurrences) break
    }
  }
  return dates
}
