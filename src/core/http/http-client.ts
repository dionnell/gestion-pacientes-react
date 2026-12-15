import { env } from '@/core/config/env'
import { ApiError } from './api-error'

async function parseBody(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${env.apiUrl}${path}`, {
    ...init,
    headers: { Accept: 'application/json', ...init.headers },
  })

  const body = await parseBody(response)
  if (!response.ok) {
    throw new ApiError(response.status, body)
  }
  return body as T
}

export const http = {
  get: <T>(path: string, signal?: AbortSignal) => request<T>(path, { signal }),
}
