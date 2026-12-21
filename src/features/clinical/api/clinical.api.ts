import { http } from '@/core/http/http-client'
import type {
  ClinicalRecord,
  Goal,
  GoalInput,
  GoalStatus,
  SaveSessionInput,
  SessionNote,
  SessionTemplate,
  SessionWorkspace,
} from '../model/clinical.types'

export const clinicalApi = {
  templates: (signal?: AbortSignal) => http.get<SessionTemplate[]>('/session-templates', { signal }),
  workspace: (appointmentId: string, signal?: AbortSignal) =>
    http.get<SessionWorkspace>(`/appointments/${appointmentId}/session`, { signal }),
  saveSession: (appointmentId: string, input: SaveSessionInput) =>
    http.put<SessionNote>(`/appointments/${appointmentId}/session`, input),
  record: (patientId: string, signal?: AbortSignal) =>
    http.get<ClinicalRecord>(`/patients/${patientId}/clinical-record`, { signal }),
  createGoal: (patientId: string, input: GoalInput) => http.post<Goal>(`/patients/${patientId}/goals`, input),
  updateGoal: (goalId: string, input: Partial<GoalInput> & { status?: GoalStatus }) =>
    http.patch<Goal>(`/goals/${goalId}`, input),
}
