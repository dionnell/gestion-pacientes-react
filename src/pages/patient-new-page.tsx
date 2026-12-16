import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getErrorMessage } from '@/core/http/api-error'
import { PatientForm, useCreatePatient, type PatientFormValues } from '@/features/patients'

export function PatientNewPage() {
  const navigate = useNavigate()
  const createPatient = useCreatePatient()
  const [serverError, setServerError] = useState<string | null>(null)

  async function handleSubmit(values: PatientFormValues) {
    setServerError(null)
    try {
      const patient = await createPatient.mutateAsync(values)
      toast.success('Paciente registrado')
      navigate(`/patients/${patient.id}`, { replace: true })
    } catch (error) {
      setServerError(getErrorMessage(error, 'No se pudo registrar al paciente'))
    }
  }

  return (
    <div className="grid max-w-3xl gap-6">
      <div className="grid gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Nuevo paciente</h1>
        <p className="text-sm text-muted-foreground">Registra sus datos de contacto y el motivo de consulta.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Datos del paciente</CardTitle>
          <CardDescription>Solo nombre y apellido son obligatorios.</CardDescription>
        </CardHeader>
        <CardContent>
          <PatientForm
            showConsents
            submitLabel="Registrar paciente"
            serverError={serverError}
            onSubmit={handleSubmit}
            onCancel={() => navigate('/patients')}
          />
        </CardContent>
      </Card>
    </div>
  )
}
