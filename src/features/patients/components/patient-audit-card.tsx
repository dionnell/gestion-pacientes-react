import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDateTime } from '@/lib/format'
import { usePatientAudit } from '../hooks/use-patients'
import { AUDIT_ACTION_LABELS, AUDIT_SECTION_LABELS, CONSENT_LABELS, FIELD_LABELS } from '../model/labels'
import type { AuditEvent, ConsentType } from '../model/patients.types'

function describe(event: AuditEvent): string {
  const section = event.metadata?.section ? AUDIT_SECTION_LABELS[event.metadata.section] : undefined
  const base = section ? `${AUDIT_ACTION_LABELS[event.action]} (${section})` : AUDIT_ACTION_LABELS[event.action]
  const fields = event.metadata?.fields
  const types = event.metadata?.types
  if (fields?.length) return `${base}: ${fields.map((field) => FIELD_LABELS[field] ?? field).join(', ')}`
  if (types?.length) return `${base}: ${types.map((type) => CONSENT_LABELS[type as ConsentType] ?? type).join(', ')}`
  return base
}

/** Quién consultó o modificó la ficha y cuándo. Solo para administradores. */
export function PatientAuditCard({ patientId }: { patientId: string }) {
  const { data: events, isPending, isError } = usePatientAudit(patientId, true)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Historial de accesos</CardTitle>
        <CardDescription>Quién consultó o modificó esta ficha y cuándo.</CardDescription>
      </CardHeader>
      <CardContent>
        {isPending && <Skeleton className="h-16 w-full" />}
        {isError && <p className="text-sm text-destructive">No se pudo cargar el historial.</p>}
        {events && events.length === 0 && <p className="text-sm text-muted-foreground">Sin eventos todavía.</p>}
        {events && events.length > 0 && (
          <ul className="grid max-h-80 gap-2 overflow-y-auto text-sm">
            {events.map((event) => (
              <li key={event.id} className="flex flex-wrap justify-between gap-x-4 border-b pb-2 last:border-0">
                <span>
                  <span className="font-medium">{event.userName ?? 'Usuario eliminado'}</span>
                  <span className="text-muted-foreground"> · {describe(event)}</span>
                </span>
                <span className="text-muted-foreground">{formatDateTime(event.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
