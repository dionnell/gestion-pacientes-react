export type UserRole = 'ADMIN' | 'PROFESSIONAL' | 'SECRETARY'
export type ProfessionType = 'KINESIOLOGIST' | 'PSYCHOLOGIST'

export interface SessionUser {
  id: string
  firstName: string
  lastName: string
  email: string
  role: UserRole
  profession: ProfessionType | null
  organization: { id: string; name: string }
}

export interface AuthResponse {
  accessToken: string
  user: SessionUser
}

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput {
  organizationName: string
  firstName: string
  lastName: string
  email: string
  password: string
  profession?: ProfessionType
}
