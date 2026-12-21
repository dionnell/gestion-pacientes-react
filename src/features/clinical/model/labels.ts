import type { GoalStatus, ProfessionType } from './clinical.types'

export const GOAL_STATUS_LABELS: Record<GoalStatus, string> = {
  PENDING: 'Pendiente',
  IN_PROGRESS: 'En curso',
  ACHIEVED: 'Logrado',
  DISCARDED: 'Descartado',
}

export const GOAL_STATUS_BADGE: Record<GoalStatus, 'outline' | 'default' | 'success' | 'secondary'> = {
  PENDING: 'outline',
  IN_PROGRESS: 'default',
  ACHIEVED: 'success',
  DISCARDED: 'secondary',
}

export const PROFESSION_SHORT_LABELS: Record<ProfessionType, string> = {
  KINESIOLOGIST: 'Kinesiología',
  PSYCHOLOGIST: 'Psicología',
}
