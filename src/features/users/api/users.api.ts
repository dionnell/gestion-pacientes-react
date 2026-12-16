import { http } from '@/core/http/http-client'
import type { CreateUserInput, OrganizationUser } from '../model/users.types'

export const usersApi = {
  list: (signal?: AbortSignal) => http.get<OrganizationUser[]>('/users', { signal }),
  create: (input: CreateUserInput) => http.post<OrganizationUser>('/users', input),
  setActive: (id: string, isActive: boolean) =>
    http.patch<OrganizationUser>(`/users/${id}/${isActive ? 'activate' : 'deactivate'}`),
}
