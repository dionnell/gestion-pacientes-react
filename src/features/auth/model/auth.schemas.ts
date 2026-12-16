import { z } from 'zod'

export const loginSchema = z.object({
  email: z.email('Ingresa un correo válido'),
  password: z.string().min(1, 'Ingresa tu contraseña'),
})
export type LoginValues = z.infer<typeof loginSchema>

// Las reglas replican las de la API (la API siempre vuelve a validar).
export const registerSchema = z.object({
  organizationName: z.string().trim().min(1, 'Ingresa el nombre de tu consulta o centro').max(120),
  firstName: z.string().trim().min(1, 'Ingresa tu nombre').max(80),
  lastName: z.string().trim().min(1, 'Ingresa tu apellido').max(80),
  email: z.email('Ingresa un correo válido'),
  password: z.string().min(10, 'Debe tener al menos 10 caracteres').max(72, 'Máximo 72 caracteres'),
  // "NONE": administra, pero no atiende pacientes.
  profession: z.enum(['NONE', 'KINESIOLOGIST', 'PSYCHOLOGIST']),
})
export type RegisterValues = z.infer<typeof registerSchema>
