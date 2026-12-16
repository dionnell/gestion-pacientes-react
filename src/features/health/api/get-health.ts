import { http } from '@/core/http/http-client'
import type { HealthStatus } from '../model/health.types'

export function getHealth(signal?: AbortSignal): Promise<HealthStatus> {
  return http.get<HealthStatus>('/health', { signal, auth: false })
}
