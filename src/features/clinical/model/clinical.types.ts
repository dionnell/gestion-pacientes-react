export type ProfessionType = 'KINESIOLOGIST' | 'PSYCHOLOGIST'
export type FieldType = 'text' | 'longtext' | 'scale' | 'select'

export interface TemplateField {
  key: string
  label: string
  type: FieldType
  hint?: string
  min?: number
  max?: number
  maxLength?: number
  options?: { value: string; label: string }[]
}

export interface SessionTemplate {
  profession: ProfessionType
  version: number
  title: string
  fields: TemplateField[]
}

export type GoalStatus = 'PENDING' | 'IN_PROGRESS' | 'ACHIEVED' | 'DISCARDED'

export interface Goal {
  id: string
  patientId: string
  description: string
  status: GoalStatus
  /** YYYY-MM-DD */
  startDate: string
  targetDate: string | null
  achievedAt: string | null
  /** Último avance registrado en una sesión (0 a 100) */
  latestProgressPercent: number | null
  createdAt: string
}

export interface GoalProgressEntry {
  goalId: string
  goalDescription: string
  progressPercent: number | null
  comment: string | null
}

export interface SessionNote {
  id: string
  appointmentId: string
  patientId: string
  authorId: string
  authorName: string
  evolution: string
  /** Solo trae contenido si quien consulta es el autor */
  privateNote: string | null
  isAuthor: boolean
  templateType: ProfessionType | null
  templateVersion: number
  template: Record<string, string | number>
  goalProgress: GoalProgressEntry[]
  appointmentStartsAt: string
  createdAt: string
  updatedAt: string
}

export interface SessionWorkspace {
  appointment: {
    id: string
    startsAt: string
    endsAt: string
    status: string
    patient: { id: string; firstName: string; lastName: string }
    professional: { id: string; firstName: string; lastName: string }
  }
  template: SessionTemplate
  note: SessionNote | null
  goals: Goal[]
  canEdit: boolean
  cannotEditReason: string | null
}

export interface ClinicalRecord {
  goals: Goal[]
  sessions: SessionNote[]
}

export interface SaveSessionInput {
  evolution: string
  privateNote: string | null
  template: Record<string, string | number>
  goalProgress: { goalId: string; progressPercent: number | null; comment: string | null }[]
}

export interface GoalInput {
  description: string
  targetDate: string | null
}
