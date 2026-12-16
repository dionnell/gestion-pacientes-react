import type { ProfessionType, UserRole } from '@/features/auth'

export interface OrganizationUser {
  id: string
  email: string
  firstName: string
  lastName: string
  role: UserRole
  profession: ProfessionType | null
  isActive: boolean
  createdAt: string
}

export interface CreateUserInput {
  email: string
  password: string
  firstName: string
  lastName: string
  role: UserRole
  profession?: ProfessionType
}
