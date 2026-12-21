import type { AuditEvent, ConsentState, ConsentType } from './patients.types'

export const CONSENT_LABELS: Record<ConsentType, string> = {
  INFORMED_TREATMENT: 'Consentimiento informado de tratamiento',
  DATA_PROCESSING: 'Tratamiento de datos personales y de salud',
}

export const CONSENT_STATE_LABELS: Record<ConsentState, string> = {
  VALID: 'Vigente',
  OUTDATED: 'Desactualizado',
  MISSING: 'Pendiente',
}

export const AUDIT_ACTION_LABELS: Record<AuditEvent['action'], string> = {
  READ: 'Consultó la ficha',
  CREATE: 'Registró al paciente',
  UPDATE: 'Editó datos',
  ARCHIVE: 'Archivó al paciente',
  RESTORE: 'Restauró al paciente',
  CONSENT: 'Registró consentimiento',
}

export const FIELD_LABELS: Record<string, string> = {
  firstName: 'nombre',
  lastName: 'apellido',
  email: 'correo',
  phone: 'teléfono',
  birthDate: 'fecha de nacimiento',
  reasonForVisit: 'motivo de consulta',
  evolution: 'evolución',
  privateNote: 'nota privada',
  template: 'campos de la plantilla',
  goalProgress: 'avance de objetivos',
  description: 'descripción',
  status: 'estado',
  targetDate: 'fecha meta',
}

export const AUDIT_SECTION_LABELS: Record<string, string> = {
  sessions: 'sesiones',
  goals: 'objetivos terapéuticos',
  clinical: 'ficha clínica',
}
