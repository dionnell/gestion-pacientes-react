import { http } from '@/core/http/http-client'
import type { AuthResponse, LoginInput, RegisterInput } from '../model/auth.types'

export const authApi = {
  login: (input: LoginInput) => http.post<AuthResponse>('/auth/login', input, { auth: false }),
  register: (input: RegisterInput) => http.post<AuthResponse>('/auth/register', input, { auth: false }),
  refresh: () => http.post<AuthResponse>('/auth/refresh', undefined, { auth: false }),
  forgotPassword: (email: string) => http.post<null>('/auth/forgot-password', { email }, { auth: false }),
  resetPassword: (input: { token: string; password: string }) =>
    http.post<null>('/auth/reset-password', input, { auth: false }),
  logout: () => http.post<null>('/auth/logout', undefined, { auth: false }),
}
