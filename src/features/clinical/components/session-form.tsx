import { zodResolver } from '@hookform/resolvers/zod'
import { CircleAlert, Lock, LoaderCircle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useForm, type Resolver } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { getErrorMessage } from '@/core/http/api-error'
import { useSaveSession } from '../hooks/use-clinical'
import { buildSessionSchema, defaultSessionValues, toSaveInput, type SessionFormValues } from '../model/session.schemas'
import type { SessionWorkspace } from '../model/clinical.types'
import { TemplateFields } from './template-fields'

/** Formulario de la sesión: campos de la profesión, evolución, avance de objetivos y nota privada. */
export function SessionForm({ workspace }: { workspace: SessionWorkspace }) {
  const { template, goals, note, appointment } = workspace
  const navigate = useNavigate()
  const save = useSaveSession(appointment.id)
  const [serverError, setServerError] = useState<string | null>(null)

  const schema = useMemo(() => buildSessionSchema(template), [template])
  const form = useForm<SessionFormValues>({
    resolver: zodResolver(schema) as unknown as Resolver<SessionFormValues>,
    defaultValues: defaultSessionValues(template, goals, note),
  })

  const willComplete = appointment.status !== 'COMPLETED'

  async function onSubmit(values: SessionFormValues) {
    setServerError(null)
    try {
      await save.mutateAsync(toSaveInput(template, values))
      toast.success('Sesión guardada')
      navigate(`/patients/${appointment.patient.id}`)
    } catch (error) {
      setServerError(getErrorMessage(error, 'No se pudo guardar la sesión'))
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6" noValidate>
        <Card>
          <CardHeader>
            <CardTitle>{template.title}</CardTitle>
            <CardDescription>Campos propios de tu profesión. Todos son opcionales.</CardDescription>
          </CardHeader>
          <CardContent>
            <TemplateFields template={template} control={form.control} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Evolución</CardTitle>
            <CardDescription>
              Lo que ocurrió en la sesión. Lo ve el resto de los profesionales de la consulta.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="evolution"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="sr-only">Evolución</FormLabel>
                  <FormControl>
                    <Textarea rows={6} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {goals.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Avance de objetivos terapéuticos</CardTitle>
              <CardDescription>
                Indica cuánto avanzó cada objetivo en esta sesión (0 a 100 %). Es opcional.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-5">
              {goals.map((goal) => (
                <div key={goal.id} className="grid gap-3 rounded-lg border p-3 sm:grid-cols-[1fr_8rem]">
                  <div className="sm:col-span-2">
                    <p className="text-sm font-medium">{goal.description}</p>
                    {goal.latestProgressPercent !== null && (
                      <p className="text-xs text-muted-foreground">
                        Último avance registrado: {goal.latestProgressPercent}%
                      </p>
                    )}
                  </div>
                  <FormField
                    control={form.control}
                    name={`goals.${goal.id}.comment`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Comentario</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`goals.${goal.id}.progress`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Avance (%)</FormLabel>
                        <FormControl>
                          <Input type="number" inputMode="numeric" min={0} max={100} step={1} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        <Card className="border-dashed">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="size-4" aria-hidden /> Nota privada
            </CardTitle>
            <CardDescription>
              Solo tú puedes verla. Ni administración ni otros profesionales de la consulta tienen acceso, y no aparece
              en la ficha compartida.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="privateNote"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="sr-only">Nota privada</FormLabel>
                  <FormControl>
                    <Textarea rows={4} {...field} />
                  </FormControl>
                  <FormDescription>Úsala para tus hipótesis, impresiones o recordatorios personales.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {serverError && (
          <Alert variant="destructive">
            <CircleAlert />
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting && <LoaderCircle className="animate-spin" />}
            Guardar sesión
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>
            Cancelar
          </Button>
          {willComplete && (
            <span className="text-sm text-muted-foreground">Al guardar, la cita se marca como realizada.</span>
          )}
        </div>
      </form>
    </Form>
  )
}
