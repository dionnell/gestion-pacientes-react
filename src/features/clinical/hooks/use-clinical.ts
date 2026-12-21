import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { clinicalApi } from '../api/clinical.api'
import type { GoalInput, GoalStatus, SaveSessionInput } from '../model/clinical.types'

const CLINICAL_KEY = ['clinical'] as const

export function useSessionTemplates() {
  return useQuery({
    queryKey: [...CLINICAL_KEY, 'templates'],
    queryFn: ({ signal }) => clinicalApi.templates(signal),
    staleTime: Infinity,
  })
}

export function useSessionWorkspace(appointmentId: string) {
  return useQuery({
    queryKey: [...CLINICAL_KEY, 'workspace', appointmentId],
    queryFn: ({ signal }) => clinicalApi.workspace(appointmentId, signal),
  })
}

export function usePatientClinicalRecord(patientId: string) {
  return useQuery({
    queryKey: [...CLINICAL_KEY, 'record', patientId],
    queryFn: ({ signal }) => clinicalApi.record(patientId, signal),
  })
}

/** Guardar una sesión cambia la cita (pasa a "realizada") y la auditoría: se refrescan también. */
function useInvalidateClinical() {
  const queryClient = useQueryClient()
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: CLINICAL_KEY }),
      queryClient.invalidateQueries({ queryKey: ['agenda'] }),
      queryClient.invalidateQueries({ queryKey: ['patients', 'audit'] }),
    ])
  }
}

export function useSaveSession(appointmentId: string) {
  const invalidate = useInvalidateClinical()
  return useMutation({
    mutationFn: (input: SaveSessionInput) => clinicalApi.saveSession(appointmentId, input),
    onSuccess: invalidate,
  })
}

export function useCreateGoal(patientId: string) {
  const invalidate = useInvalidateClinical()
  return useMutation({
    mutationFn: (input: GoalInput) => clinicalApi.createGoal(patientId, input),
    onSuccess: invalidate,
  })
}

export function useUpdateGoal() {
  const invalidate = useInvalidateClinical()
  return useMutation({
    mutationFn: ({
      id,
      ...input
    }: {
      id: string
      description?: string
      targetDate?: string | null
      status?: GoalStatus
    }) => clinicalApi.updateGoal(id, input),
    onSuccess: invalidate,
  })
}
