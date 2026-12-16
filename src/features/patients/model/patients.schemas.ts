import { z } from 'zod'
import { todayIsoDate } from '@/lib/format'
import { CONSENT_TYPES } from './patients.types'

const PHONE_PATTERN = /^[+\d][\d\s()-]{5,29}$/
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

// Las reglas replican las de la API (la API siempre vuelve a validar).
export const patientFormSchema = z.object({
  firstName: z.string().trim().min(1, 'Ingresa el nombre').max(80, 'Máximo 80 caracteres'),
  lastName: z.string().trim().min(1, 'Ingresa el apellido').max(80, 'Máximo 80 caracteres'),
  email: z
    .string()
    .trim()
    .refine((value) => value === '' || z.email().safeParse(value).success, 'Ingresa un correo válido'),
  phone: z
    .string()
    .trim()
    .refine((value) => value === '' || PHONE_PATTERN.test(value), 'Ingresa un teléfono válido (ej: +56 9 1234 5678)'),
  birthDate: z
    .string()
    .refine(
      (value) => value === '' || (DATE_PATTERN.test(value) && value >= '1900-01-01' && value <= todayIsoDate()),
      'Ingresa una fecha de nacimiento válida',
    ),
  reasonForVisit: z.string().trim().max(2000, 'Máximo 2000 caracteres'),
  consents: z.array(z.enum(CONSENT_TYPES)),
})

export type PatientFormValues = z.infer<typeof patientFormSchema>

export const EMPTY_PATIENT_FORM: PatientFormValues = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  birthDate: '',
  reasonForVisit: '',
  consents: [],
}
