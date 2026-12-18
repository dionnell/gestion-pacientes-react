export type AppointmentStatus = 'SCHEDULED' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW'
export type ProfessionType = 'KINESIOLOGIST' | 'PSYCHOLOGIST'
export type SlotViolation = 'INVALID_TIME' | 'PAST' | 'OUTSIDE_HOURS' | 'BLOCKED' | 'OVERLAP'

export interface PersonRef {
  id: string
  firstName: string
  lastName: string
}

export interface Appointment {
  id: string
  patient: PersonRef
  professional: PersonRef & { profession: ProfessionType | null }
  /** Instante UTC (ISO 8601) */
  startsAt: string
  endsAt: string
  status: AppointmentStatus
  recurrenceId: string | null
}

export interface TimeBlock {
  id: string
  professionalId: string | null
  professionalName: string | null
  startsAt: string
  endsAt: string
  reason: string
}

export interface Agenda {
  timeZone: string
  appointments: Appointment[]
  blocks: TimeBlock[]
}

export interface DayHours {
  start: string
  end: string
}
/** Claves "1" (lunes) a "7" (domingo). null = sin atención. */
export type WorkingHours = Record<string, DayHours | null>

export interface ProfessionalSettings {
  professionalId: string
  appointmentDurationMinutes: number
  workingHours: WorkingHours
}

export interface Professional {
  id: string
  firstName: string
  lastName: string
  profession: ProfessionType
  settings: ProfessionalSettings
}

export interface RecurrenceInput {
  everyWeeks: number
  weekdays: number[]
  occurrences: number
}

export interface CreateAppointmentInput {
  patientId: string
  professionalId: string
  date: string
  time: string
  durationMinutes?: number
  recurrence?: RecurrenceInput
  skipConflicts?: boolean
}

export interface SlotConflict {
  date: string
  time: string
  reason: SlotViolation
}

export interface CreateAppointmentsResult {
  created: Appointment[]
  skipped: SlotConflict[]
}

export interface CreateTimeBlockInput {
  professionalId?: string | null
  startDate: string
  endDate?: string
  allDay: boolean
  startTime?: string
  endTime?: string
  reason: string
}

export const MIN_APPOINTMENT_MINUTES = 45
export const MAX_APPOINTMENT_MINUTES = 240
