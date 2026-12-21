import { ShieldCheck } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { usePatientClinicalRecord } from '../hooks/use-clinical'
import { GoalsCard } from './goals-card'
import { SessionsTimelineCard } from './sessions-timeline-card'

/** Ficha clínica del paciente (objetivos y línea de tiempo). Solo se muestra a profesionales de la salud. */
export function PatientClinicalSection({ patientId, canEdit }: { patientId: string; canEdit: boolean }) {
  const { data, isPending, isError } = usePatientClinicalRecord(patientId)

  return (
    <section className="grid gap-6" aria-labelledby="clinical-heading">
      <div className="grid gap-1">
        <h2 id="clinical-heading" className="text-xl font-semibold tracking-tight">
          Ficha clínica
        </h2>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <ShieldCheck className="size-4" aria-hidden /> Solo la ven los profesionales de la salud. Cada consulta queda
          en el historial de accesos.
        </p>
      </div>

      {isPending && <Skeleton className="h-48 w-full" />}
      {isError && <p className="text-sm text-destructive">No se pudo cargar la ficha clínica.</p>}
      {data && (
        <>
          <GoalsCard patientId={patientId} goals={data.goals} canEdit={canEdit} />
          <SessionsTimelineCard sessions={data.sessions} goals={data.goals} />
        </>
      )}
    </section>
  )
}
