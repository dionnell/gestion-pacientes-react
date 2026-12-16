import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { ApiError, getErrorMessage } from '@/core/http/api-error'
import {
  PatientForm,
  usePatient,
  useUpdatePatient,
  type PatientFormValues,
} from '@/features/patients'

export function PatientEditPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { data: patient, isPending, error } = usePatient(id)
  const updatePatient = useUpdatePatient(id)
  const [serverError, setServerError] = useState<string | null>(null)

  if (isPending) return <Skeleton className="h-96 w-full max-w-3xl" />
  if (error instanceof ApiError && error.status === 404) return <Navigate to="/patients" replace />
  if (!patient) return <p className="text-destructive">No se pudo cargar al paciente.</p>
  if (patient.status === 'ARCHIVED') return <Navigate to={`/patients/${id}`} replace />

  async function handleSubmit(values: PatientFormValues) {
    setServerError(null)
    try {
      const { consents: _ignored, ...data } = values
      await updatePatient.mutateAsync(data)
      toast.success('Cambios guardados')
      navigate(`/patients/${id}`)
    } catch (err) {
      setServerError(getErrorMessage(err, 'No se pudieron guardar los cambios'))
    }
  }

  return (
    <div className="grid max-w-3xl gap-6">
      <h1 className="text-2xl font-semibold tracking-tight">
        Editar a {patient.firstName} {patient.lastName}
      </h1>
      <Card>
        <CardHeader>
          <CardTitle>Datos del paciente</CardTitle>
        </CardHeader>
        <CardContent>
          <PatientForm
            submitLabel="Guardar cambios"
            serverError={serverError}
            defaultValues={{
              firstName: patient.firstName,
              lastName: patient.lastName,
              email: patient.email ?? '',
              phone: patient.phone ?? '',
              birthDate: patient.birthDate ?? '',
              reasonForVisit: patient.reasonForVisit ?? '',
              consents: [],
            }}
            onSubmit={handleSubmit}
            onCancel={() => navigate(`/patients/${id}`)}
          />
        </CardContent>
      </Card>
    </div>
  )
}
