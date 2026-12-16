import { z } from 'zod'

export const createUserSchema = z
  .object({
    firstName: z.string().trim().min(1, 'Ingresa el nombre').max(80),
    lastName: z.string().trim().min(1, 'Ingresa el apellido').max(80),
    email: z.email('Ingresa un correo válido'),
    password: z.string().min(10, 'Debe tener al menos 10 caracteres').max(72, 'Máximo 72 caracteres'),
    role: z.enum(['ADMIN', 'PROFESSIONAL', 'SECRETARY']),
    profession: z.enum(['KINESIOLOGIST', 'PSYCHOLOGIST']),
  })
  .strict()

export type CreateUserValues = z.infer<typeof createUserSchema>
