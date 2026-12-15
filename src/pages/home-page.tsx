import { HealthStatusCard } from '@/features/health'

export function HomePage() {
  return (
    <main className="container">
      <h1>Pacientes 1</h1>
      <p className="muted">Gestión de pacientes y citas para kinesiólogos y psicólogos.</p>
      <HealthStatusCard />
    </main>
  )
}
