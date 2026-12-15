import { useHealth } from '../hooks/use-health'

export function HealthStatusCard() {
  const { data, isPending, isError, refetch, isFetching } = useHealth()

  return (
    <section className="card" aria-live="polite">
      <h2>Estado del sistema</h2>

      {isPending && <p>Conectando con la API…</p>}

      {isError && (
        <p className="status status--error">No se pudo conectar con la API.</p>
      )}

      {data && (
        <>
          <p className="status status--ok">API conectada</p>
          <p className="muted">
            Base de datos: {data.database === 'up' ? 'disponible' : 'sin respuesta'}
          </p>
        </>
      )}

      <button type="button" onClick={() => refetch()} disabled={isFetching}>
        {isFetching ? 'Verificando…' : 'Verificar de nuevo'}
      </button>
    </section>
  )
}
