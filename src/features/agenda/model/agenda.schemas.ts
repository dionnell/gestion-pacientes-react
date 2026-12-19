import { z } from 'zod'
import { isNotAfterNow } from '@/lib/clinic-time'
import { MAX_APPOINTMENT_MINUTES, MIN_APPOINTMENT_MINUTES } from './agenda.types'

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/

const number = (message: string) => z.number({ error: message })

// Las reglas replican las de la API (la API siempre vuelve a validar).
export const appointmentFormSchema = z
  .object({
    patientId: z.string().min(1, 'Elige un paciente'),
    professionalId: z.string().min(1, 'Elige un profesional'),
    date: z.string().regex(DATE_PATTERN, 'Ingresa una fecha válida'),
    time: z.string().regex(TIME_PATTERN, 'Ingresa una hora válida'),
    durationMinutes: number('Ingresa la duración en minutos')
      .int('Debe ser un número entero')
      .min(MIN_APPOINTMENT_MINUTES, `La duración mínima es de ${MIN_APPOINTMENT_MINUTES} minutos`)
      .max(MAX_APPOINTMENT_MINUTES, `La duración máxima es de ${MAX_APPOINTMENT_MINUTES} minutos`)
      .refine((value) => value % 5 === 0, 'Debe ser múltiplo de 5 minutos'),
    repeat: z.boolean(),
    everyWeeks: number('Elige cada cuántas semanas').int().min(1).max(4),
    weekdays: z.array(z.number().int().min(1).max(7)),
    occurrences: number('Ingresa la cantidad de sesiones')
      .int('Debe ser un número entero')
      .min(2, 'Mínimo 2 sesiones')
      .max(60, 'Máximo 60 sesiones'),
  })
  .superRefine((values, ctx) => {
    // Nunca se puede agendar antes (ni justo a) la hora actual.
    if (DATE_PATTERN.test(values.date) && TIME_PATTERN.test(values.time) && isNotAfterNow(values.date, values.time)) {
      ctx.addIssue({
        code: 'custom',
        path: ['time'],
        message: 'La cita debe ser posterior a la fecha y hora actual',
      })
    }
  })
export type AppointmentFormValues = z.infer<typeof appointmentFormSchema>

export const timeBlockFormSchema = z
  .object({
    professionalId: z.string(), // "ALL" = toda la consulta
    allDay: z.boolean(),
    startDate: z.string().regex(DATE_PATTERN, 'Ingresa una fecha válida'),
    endDate: z.string(),
    startTime: z.string(),
    endTime: z.string(),
    reason: z.string().trim().min(1, 'Indica el motivo').max(200, 'Máximo 200 caracteres'),
  })
  .superRefine((values, ctx) => {
    if (values.allDay) {
      if (values.endDate && values.endDate < values.startDate) {
        ctx.addIssue({
          code: 'custom',
          path: ['endDate'],
          message: 'Debe ser igual o posterior al inicio',
        })
      }
      return
    }
    if (!TIME_PATTERN.test(values.startTime)) {
      ctx.addIssue({
        code: 'custom',
        path: ['startTime'],
        message: 'Ingresa la hora de inicio',
      })
    }
    if (!TIME_PATTERN.test(values.endTime)) {
      ctx.addIssue({
        code: 'custom',
        path: ['endTime'],
        message: 'Ingresa la hora de término',
      })
    } else if (values.endTime <= values.startTime) {
      ctx.addIssue({
        code: 'custom',
        path: ['endTime'],
        message: 'Debe ser posterior a la de inicio',
      })
    }
  })
export type TimeBlockFormValues = z.infer<typeof timeBlockFormSchema>
