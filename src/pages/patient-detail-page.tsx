import { ArrowLeft, Pencil } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { ApiError } from '@/core/http/api-error'
import { useAuth } from '@/features/auth'
import { PatientClinicalSection } from '@/features/clinical'
import {
  ArchivePatientButton,
  ConsentCard,
  PatientAuditCard,
  usePatient,
  type PatientDetail,
} from '@/features/patients'
import { calculateAge, formatDate, formatDateTime } from '@/lib/format'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-0.5">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium break-words">{children || '—'}</dd>
    </div>
  )
}

function PatientData({ patient }: { patient: PatientDetail }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Datos del paciente</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-4 sm:grid-cols-2">
          <Field label="Correo">{patient.email}</Field>
          <Field label="Teléfono">{patient.phone}</Field>
          <Field label="Fecha de nacimiento">
            {patient.birthDate && `${formatDate(patient.birthDate)} (${calculateAge(patient.birthDate)} años)`}
          </Field>
          <Field label="Registrado el">{formatDateTime(patient.createdAt)}</Field>
          <div className="sm:col-span-2">
            <Field label="Motivo de consulta">
              <span className="whitespace-pre-wrap">{patient.reasonForVisit}</span>
            </Field>
          </div>
        </dl>
      </CardContent>
    </Card>
  )
}

export function PatientDetailPage() {
  const { id = '' } = useParams()
  const { user } = useAuth()
  const { data: patient, isPending, error } = usePatient(id)

  if (isPending) return <Skeleton className="h-96 w-full" />
  if (error instanceof ApiError && error.status === 404) return <Navigate to="/patients" replace />
  if (!patient) return <p className="text-destructive">No se pudo cargar al paciente.</p>

  const canArchive = user?.role === 'ADMIN' || user?.role === 'PROFESSIONAL'

  return (
    <div className="grid gap-6">
      <Button asChild variant="ghost" size="sm" className="justify-self-start">
        <Link to="/patients">
          <ArrowLeft aria-hidden /> Pacientes
        </Link>
      </Button>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-2">
          <h1 className="text-3xl font-bold tracking-tight">
            {patient.firstName} {patient.lastName}
          </h1>
          <div>
            <Badge variant={patient.status === 'ACTIVE' ? 'success' : 'outline'}>
              {patient.status === 'ACTIVE' ? 'Activo' : 'Archivado'}
            </Badge>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {patient.status === 'ACTIVE' && (
            <Button asChild variant="outline">
              <Link to={`/patients/${patient.id}/edit`}>
                <Pencil aria-hidden /> Editar
              </Link>
            </Button>
          )}
          {canArchive && <ArchivePatientButton patient={patient} />}
        </div>
      </div>

      <PatientData patient={patient} />
      <ConsentCard patient={patient} />
      {user?.profession && <PatientClinicalSection patientId={patient.id} canEdit={patient.status === 'ACTIVE'} />}
      {user?.role === 'ADMIN' && <PatientAuditCard patientId={patient.id} />}
    </div>
  )
}
