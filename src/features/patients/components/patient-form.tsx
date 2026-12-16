import { zodResolver } from '@hookform/resolvers/zod'
import { CircleAlert, LoaderCircle } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { todayIsoDate } from '@/lib/format'
import { useConsentTemplates } from '../hooks/use-patients'
import { EMPTY_PATIENT_FORM, patientFormSchema, type PatientFormValues } from '../model/patients.schemas'

interface PatientFormProps {
  defaultValues?: PatientFormValues
  /** Muestra los consentimientos que el paciente acepta al registrarse (solo al crear). */
  showConsents?: boolean
  submitLabel: string
  serverError?: string | null
  onSubmit: (values: PatientFormValues) => Promise<void>
  onCancel: () => void
}

export function PatientForm({
  defaultValues = EMPTY_PATIENT_FORM,
  showConsents = false,
  submitLabel,
  serverError,
  onSubmit,
  onCancel,
}: PatientFormProps) {
  const form = useForm<PatientFormValues>({
    resolver: zodResolver(patientFormSchema),
    defaultValues,
  })
  const { data: templates } = useConsentTemplates()

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-5" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nombre</FormLabel>
                <FormControl>
                  <Input autoComplete="off" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Apellido</FormLabel>
                <FormControl>
                  <Input autoComplete="off" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Correo</FormLabel>
                <FormControl>
                  <Input type="email" autoComplete="off" {...field} />
                </FormControl>
                <FormDescription>A este correo se enviarán recordatorios e indicaciones.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Teléfono</FormLabel>
                <FormControl>
                  <Input type="tel" placeholder="+56 9 1234 5678" autoComplete="off" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="birthDate"
          render={({ field }) => (
            <FormItem className="sm:max-w-xs">
              <FormLabel>Fecha de nacimiento</FormLabel>
              <FormControl>
                <Input type="date" min="1900-01-01" max={todayIsoDate()} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="reasonForVisit"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Motivo de consulta</FormLabel>
              <FormControl>
                <Textarea rows={3} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {showConsents && templates && (
          <FormField
            control={form.control}
            name="consents"
            render={({ field }) => (
              <FormItem className="rounded-lg border p-4">
                <FormLabel className="text-base">Consentimientos aceptados</FormLabel>
                <FormDescription>
                  Marca solo lo que el paciente ya aceptó. Puedes registrarlo después desde su ficha.
                </FormDescription>
                <div className="mt-2 grid gap-4">
                  {templates.map((template) => {
                    const checked = field.value.includes(template.type)
                    const checkboxId = `consent-${template.type}`
                    return (
                      <div key={template.type} className="grid gap-1.5">
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id={checkboxId}
                            checked={checked}
                            onCheckedChange={(value) =>
                              field.onChange(
                                value === true
                                  ? [...field.value, template.type]
                                  : field.value.filter((type) => type !== template.type),
                              )
                            }
                          />
                          <label htmlFor={checkboxId} className="text-sm leading-none font-medium">
                            {template.title} <span className="font-normal text-muted-foreground">(v{template.version})</span>
                          </label>
                        </div>
                        <details className="pl-6 text-sm text-muted-foreground">
                          <summary className="cursor-pointer select-none">Ver texto</summary>
                          <p className="mt-1.5 leading-relaxed">{template.text}</p>
                        </details>
                      </div>
                    )
                  })}
                </div>
              </FormItem>
            )}
          />
        )}

        {serverError && (
          <Alert variant="destructive">
            <CircleAlert />
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}

        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting && <LoaderCircle className="animate-spin" />}
            {submitLabel}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        </div>
      </form>
    </Form>
  )
}
