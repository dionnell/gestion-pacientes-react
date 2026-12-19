import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { agendaApi } from '../api/agenda.api'
import type {
  AppointmentStatus,
  CreateAppointmentInput,
  CreateTimeBlockInput,
  ProfessionalSettings,
} from '../model/agenda.types'

const AGENDA_KEY = ['agenda'] as const

export function useAgenda(
  range: { from: string; to: string },
  professionalId?: string,
  options?: { refetchIntervalMs?: number },
) {
  return useQuery({
    queryKey: [...AGENDA_KEY, 'range', range.from, range.to, professionalId ?? 'all'],
    queryFn: ({ signal }) => agendaApi.get({ ...range, professionalId }, signal),
    placeholderData: keepPreviousData, // sin parpadeos al cambiar de semana
    refetchInterval: options?.refetchIntervalMs,
  })
}

export function useProfessionals() {
  return useQuery({
    queryKey: [...AGENDA_KEY, 'professionals'],
    queryFn: ({ signal }) => agendaApi.professionals(signal),
  })
}

function useInvalidateAgenda() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: AGENDA_KEY })
}

export function useCreateAppointments() {
  const invalidate = useInvalidateAgenda()
  return useMutation({
    mutationFn: (input: CreateAppointmentInput) => agendaApi.create(input),
    onSuccess: invalidate,
  })
}

export function useSetAppointmentStatus() {
  const invalidate = useInvalidateAgenda()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: AppointmentStatus }) => agendaApi.setStatus(id, status),
    onSuccess: invalidate,
  })
}

export function useRescheduleAppointment() {
  const invalidate = useInvalidateAgenda()
  return useMutation({
    mutationFn: ({ id, date, time }: { id: string; date: string; time: string }) =>
      agendaApi.reschedule(id, { date, time }),
    onSuccess: invalidate,
  })
}

export function useCancelSeries() {
  const invalidate = useInvalidateAgenda()
  return useMutation({
    mutationFn: (id: string) => agendaApi.cancelSeries(id),
    onSuccess: invalidate,
  })
}

export function useCreateTimeBlock() {
  const invalidate = useInvalidateAgenda()
  return useMutation({
    mutationFn: (input: CreateTimeBlockInput) => agendaApi.createBlock(input),
    onSuccess: invalidate,
  })
}

export function useDeleteTimeBlock() {
  const invalidate = useInvalidateAgenda()
  return useMutation({
    mutationFn: (id: string) => agendaApi.deleteBlock(id),
    onSuccess: invalidate,
  })
}

export function useUpdateSettings(professionalId: string) {
  const invalidate = useInvalidateAgenda()
  return useMutation({
    mutationFn: (input: Omit<ProfessionalSettings, 'professionalId'>) =>
      agendaApi.updateSettings(professionalId, input),
    onSuccess: invalidate,
  })
}
