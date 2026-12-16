import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { patientsApi } from '../api/patients.api'
import type { ConsentType, PatientInput, PatientSearchParams } from '../model/patients.types'

const PATIENTS_KEY = ['patients'] as const

export function usePatients(params: PatientSearchParams) {
  return useQuery({
    queryKey: [...PATIENTS_KEY, 'list', params],
    queryFn: ({ signal }) => patientsApi.search(params, signal),
    placeholderData: keepPreviousData, // evita parpadeos al buscar o cambiar de página
  })
}

export function usePatient(id: string) {
  return useQuery({
    queryKey: [...PATIENTS_KEY, 'detail', id],
    queryFn: ({ signal }) => patientsApi.get(id, signal),
  })
}

export function usePatientAudit(id: string, enabled: boolean) {
  return useQuery({
    queryKey: [...PATIENTS_KEY, 'audit', id],
    queryFn: ({ signal }) => patientsApi.audit(id, signal),
    enabled,
  })
}

export function useConsentTemplates() {
  return useQuery({
    queryKey: ['consent-templates'],
    queryFn: ({ signal }) => patientsApi.consentTemplates(signal),
    staleTime: Infinity,
  })
}

function useInvalidatePatients() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: PATIENTS_KEY })
}

export function useCreatePatient() {
  const invalidate = useInvalidatePatients()
  return useMutation({ mutationFn: (input: PatientInput) => patientsApi.create(input), onSuccess: invalidate })
}

export function useUpdatePatient(id: string) {
  const invalidate = useInvalidatePatients()
  return useMutation({
    mutationFn: (input: Omit<PatientInput, 'consents'>) => patientsApi.update(id, input),
    onSuccess: invalidate,
  })
}

export function useSetPatientArchived(id: string) {
  const invalidate = useInvalidatePatients()
  return useMutation({
    mutationFn: (archived: boolean) => (archived ? patientsApi.archive(id) : patientsApi.restore(id)),
    onSuccess: invalidate,
  })
}

export function useRecordConsent(id: string) {
  const invalidate = useInvalidatePatients()
  return useMutation({
    mutationFn: (type: ConsentType) => patientsApi.recordConsent(id, type),
    onSuccess: invalidate,
  })
}
