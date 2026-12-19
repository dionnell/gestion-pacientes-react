import type { AppointmentStatus, SlotViolation } from './agenda.types'

export const STATUS_LABELS: Record<AppointmentStatus, string> = {
  SCHEDULED: 'Agendada',
  CONFIRMED: 'Confirmada',
  COMPLETED: 'Realizada',
  CANCELLED: 'Cancelada',
  NO_SHOW: 'No asistió',
}

export const VIOLATION_LABELS: Record<SlotViolation, string> = {
  INVALID_TIME: 'esa hora no existe ese día (cambio de horario)',
  PAST: 'la fecha y hora ya pasaron',
  OUTSIDE_HOURS: 'fuera del horario de atención',
  BLOCKED: 'horario bloqueado',
  OVERLAP: 'el profesional ya tiene una cita',
}

/** 1 = lunes ... 7 = domingo */
export const WEEKDAY_NAMES: Record<number, string> = {
  1: 'Lunes',
  2: 'Martes',
  3: 'Miércoles',
  4: 'Jueves',
  5: 'Viernes',
  6: 'Sábado',
  7: 'Domingo',
}

export const WEEKDAY_INITIALS: Record<number, string> = {
  1: 'L',
  2: 'M',
  3: 'X',
  4: 'J',
  5: 'V',
  6: 'S',
  7: 'D',
}

export const STATUS_BADGE_VARIANTS: Record<
  AppointmentStatus,
  'default' | 'success' | 'secondary' | 'destructive' | 'outline'
> = {
  SCHEDULED: 'default',
  CONFIRMED: 'success',
  COMPLETED: 'secondary',
  CANCELLED: 'outline',
  NO_SHOW: 'destructive',
}
