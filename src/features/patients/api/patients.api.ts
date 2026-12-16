import { http } from '@/core/http/http-client'
import type {
  AuditEvent,
  ConsentTemplate,
  ConsentType,
  Patient,
  PatientDetail,
  PatientInput,
  PatientPage,
  PatientSearchParams,
} from '../model/patients.types'

const PAGE_SIZE = 20

export const patientsApi = {
  search: (params: PatientSearchParams, signal?: AbortSignal) => {
    const query = new URLSearchParams({
      status: params.status,
      page: String(params.page),
      pageSize: String(PAGE_SIZE),
    })
    if (params.search) query.set('search', params.search)
    return http.get<PatientPage>(`/patients?${query}`, { signal })
  },
  get: (id: string, signal?: AbortSignal) => http.get<PatientDetail>(`/patients/${id}`, { signal }),
  create: (input: PatientInput) => http.post<Patient>('/patients', input),
  update: (id: string, input: Omit<PatientInput, 'consents'>) => http.patch<Patient>(`/patients/${id}`, input),
  archive: (id: string) => http.post<Patient>(`/patients/${id}/archive`),
  restore: (id: string) => http.post<Patient>(`/patients/${id}/restore`),
  recordConsent: (id: string, type: ConsentType) => http.post<null>(`/patients/${id}/consents`, { type }),
  audit: (id: string, signal?: AbortSignal) => http.get<AuditEvent[]>(`/patients/${id}/audit`, { signal }),
  consentTemplates: (signal?: AbortSignal) => http.get<ConsentTemplate[]>('/consent-templates', { signal }),
}
