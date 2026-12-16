import { http } from '@/core/http/http-client'
import type { AuthResponse, LoginInput, RegisterInput } from '../model/auth.types'

export const authApi = {
  login: (input: LoginInput) => http.post<AuthResponse>('/auth/login', input, { auth: false }),
  register: (input: RegisterInput) => http.post<AuthResponse>('/auth/register', input, { auth: false }),
  refresh: () => http.post<AuthResponse>('/auth/refresh', undefined, { auth: false }),
  logout: () => http.post<null>('/auth/logout', undefined, { auth: false }),
}
