import type { ProfessionType, UserRole } from './auth.types'

export const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: 'Administrador',
  PROFESSIONAL: 'Profesional',
  SECRETARY: 'Secretaría',
}

export const PROFESSION_LABELS: Record<ProfessionType, string> = {
  KINESIOLOGIST: 'Kinesiología',
  PSYCHOLOGIST: 'Psicología',
}
