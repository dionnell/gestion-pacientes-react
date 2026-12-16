export class ApiError extends Error {
  readonly status: number
  readonly body: unknown

  constructor(status: number, body: unknown) {
    super(`La API respondió con estado ${status}`)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

/** Extrae un mensaje legible de los errores que devuelve la API (NestJS). */
export function getErrorMessage(error: unknown, fallback = 'Ocurrió un error inesperado'): string {
  if (error instanceof ApiError && typeof error.body === 'object' && error.body !== null) {
    const message = (error.body as { message?: unknown }).message
    if (typeof message === 'string') return message
    if (Array.isArray(message)) return message.join('. ')
  }
  if (error instanceof TypeError) return 'No se pudo conectar con el servidor'
  return fallback
}
