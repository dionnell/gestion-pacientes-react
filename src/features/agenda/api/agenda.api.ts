import { http } from '@/core/http/http-client'
import type {
  Agenda,
  Appointment,
  AppointmentStatus,
  CreateAppointmentInput,
  CreateAppointmentsResult,
  CreateTimeBlockInput,
  Professional,
  ProfessionalSettings,
  TimeBlock,
} from '../model/agenda.types'

export const agendaApi = {
  get: (params: { from: string; to: string; professionalId?: string }, signal?: AbortSignal) => {
    const query = new URLSearchParams({ from: params.from, to: params.to })
    if (params.professionalId) query.set('professionalId', params.professionalId)
    return http.get<Agenda>(`/agenda?${query}`, { signal })
  },
  professionals: (signal?: AbortSignal) => http.get<Professional[]>('/professionals', { signal }),
  settings: (professionalId: string, signal?: AbortSignal) =>
    http.get<ProfessionalSettings>(`/professionals/${professionalId}/settings`, { signal }),
  updateSettings: (professionalId: string, input: Omit<ProfessionalSettings, 'professionalId'>) =>
    http.put<ProfessionalSettings>(`/professionals/${professionalId}/settings`, input),
  create: (input: CreateAppointmentInput) => http.post<CreateAppointmentsResult>('/appointments', input),
  setStatus: (id: string, status: AppointmentStatus) =>
    http.patch<Appointment>(`/appointments/${id}/status`, { status }),
  reschedule: (id: string, input: { date: string; time: string }) =>
    http.patch<Appointment>(`/appointments/${id}/reschedule`, input),
  cancelSeries: (id: string) => http.post<{ cancelled: number }>(`/appointments/${id}/cancel-series`),
  createBlock: (input: CreateTimeBlockInput) =>
    http.post<{ block: TimeBlock; affectedAppointments: number }>('/time-blocks', input),
  deleteBlock: (id: string) => http.delete<null>(`/time-blocks/${id}`),
}
