/**
 * Permite que el cliente HTTP renueve la sesión sin depender de la feature de auth
 * (la feature registra aquí su función). Las llamadas simultáneas comparten una
 * sola petición: el refresh token rota y no se puede usar dos veces.
 */
type Refresher = () => Promise<string | null>

let refresher: Refresher | null = null
let inFlight: Promise<string | null> | null = null

export function registerSessionRefresher(fn: Refresher | null): void {
  refresher = fn
}

export function refreshSession(): Promise<string | null> {
  if (!refresher) return Promise.resolve(null)
  inFlight ??= refresher().finally(() => {
    inFlight = null
  })
  return inFlight
}
