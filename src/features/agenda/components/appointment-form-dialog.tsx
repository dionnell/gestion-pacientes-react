import { zodResolver } from '@hookform/resolvers/zod'
import { CircleAlert, LoaderCircle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ApiError, getErrorMessage } from '@/core/http/api-error'
import { formatDayLong, formatDayMonth, formatWeekdayShort } from '@/lib/clinic-time'
import { cn } from '@/lib/utils'
import { useCreateAppointments } from '../hooks/use-agenda'
import { appointmentFormSchema, type AppointmentFormValues } from '../model/agenda.schemas'
import { MIN_APPOINTMENT_MINUTES, type Professional, type SlotConflict } from '../model/agenda.types'
import { VIOLATION_LABELS, WEEKDAY_INITIALS, WEEKDAY_NAMES } from '../model/labels'
import { previewOccurrenceDates } from '../model/recurrence'
import { PatientPicker } from './patient-picker'

interface AppointmentFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  professionals: Professional[]
  /** Profesional preseleccionado (el filtro de la agenda). */
  defaultProfessionalId?: string
  /** Si es un profesional, solo puede agendar en su propia agenda. */
  lockedProfessionalId?: string
  defaultDate: string
  defaultTime: string
}

function conflictLabel(conflict: SlotConflict): string {
  return `${formatWeekdayShort(conflict.date)} ${formatDayMonth(conflict.date)} ${conflict.time}: ${VIOLATION_LABELS[conflict.reason]}`
}

export function AppointmentFormDialog(props: AppointmentFormDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      {/* El contenido se crea de cero cada vez que se abre: el formulario parte limpio. */}
      <DialogContent className="sm:max-w-xl">
        <AppointmentFormBody {...props} />
      </DialogContent>
    </Dialog>
  )
}

function AppointmentFormBody({
  onOpenChange,
  professionals,
  defaultProfessionalId,
  lockedProfessionalId,
  defaultDate,
  defaultTime,
}: AppointmentFormDialogProps) {
  const createAppointments = useCreateAppointments()
  const [serverError, setServerError] = useState<string | null>(null)
  const [conflicts, setConflicts] = useState<SlotConflict[]>([])

  const initialProfessionalId =
    lockedProfessionalId ?? defaultProfessionalId ?? (professionals.length === 1 ? professionals[0].id : '')
  const durationOf = (professionalId: string) =>
    professionals.find((p) => p.id === professionalId)?.settings.appointmentDurationMinutes ?? MIN_APPOINTMENT_MINUTES

  const form = useForm<AppointmentFormValues>({
    resolver: zodResolver(appointmentFormSchema),
    defaultValues: {
      patientId: '',
      professionalId: initialProfessionalId,
      date: defaultDate,
      time: defaultTime,
      durationMinutes: durationOf(initialProfessionalId),
      repeat: false,
      everyWeeks: 1,
      weekdays: [],
      occurrences: 8,
    },
  })

  const [repeat, date, everyWeeks, weekdays, occurrences] = useWatch({
    control: form.control,
    name: ['repeat', 'date', 'everyWeeks', 'weekdays', 'occurrences'],
  })

  const series = useMemo(() => {
    if (!repeat || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isInteger(occurrences) || occurrences < 2) return null
    return previewOccurrenceDates(date, { everyWeeks, weekdays, occurrences })
  }, [repeat, date, everyWeeks, weekdays, occurrences])

  async function submit(values: AppointmentFormValues, skipConflicts = false) {
    setServerError(null)
    setConflicts([])
    try {
      const result = await createAppointments.mutateAsync({
        patientId: values.patientId,
        professionalId: values.professionalId,
        date: values.date,
        time: values.time,
        durationMinutes: values.durationMinutes,
        skipConflicts: skipConflicts || undefined,
        recurrence: values.repeat
          ? {
              everyWeeks: values.everyWeeks,
              weekdays: values.weekdays,
              occurrences: values.occurrences,
            }
          : undefined,
      })
      const count = result.created.length
      toast.success(count === 1 ? 'Cita agendada' : `${count} sesiones agendadas`)
      if (result.skipped.length > 0)
        toast.info(`Se omitieron ${result.skipped.length} sesiones que no estaban disponibles`)
      onOpenChange(false)
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        const body = error.body as {
          message?: string
          conflicts?: SlotConflict[]
        }
        setConflicts(body.conflicts ?? [])
        setServerError(body.message ?? 'El horario no está disponible')
      } else {
        setServerError(getErrorMessage(error, 'No se pudo agendar la cita'))
      }
    }
  }

  const canSkipConflicts = series !== null && conflicts.length > 0 && conflicts.length < series.length

  return (
    <>
      <DialogHeader>
        <DialogTitle>Nueva cita</DialogTitle>
        <DialogDescription>Las horas son en hora de Chile.</DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form onSubmit={form.handleSubmit((values) => submit(values))} className="grid gap-4" noValidate>
          <FormField
            control={form.control}
            name="patientId"
            render={({ field, fieldState }) => (
              <FormItem>
                <FormLabel>Paciente</FormLabel>
                <PatientPicker value={field.value} onChange={field.onChange} invalid={!!fieldState.error} />
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="professionalId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Profesional</FormLabel>
                <Select
                  value={field.value}
                  disabled={!!lockedProfessionalId}
                  onValueChange={(value) => {
                    field.onChange(value)
                    form.setValue('durationMinutes', durationOf(value))
                  }}
                >
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Elige un profesional" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {professionals.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.firstName} {p.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Fecha</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="time"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hora</FormLabel>
                  <FormControl>
                    <Input type="time" step={300} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="durationMinutes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Duración (min)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      inputMode="numeric"
                      min={MIN_APPOINTMENT_MINUTES}
                      step={5}
                      {...field}
                      value={Number.isNaN(field.value) ? '' : field.value}
                      onChange={(event) =>
                        field.onChange(event.target.value === '' ? Number.NaN : Number(event.target.value))
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="repeat"
            render={({ field }) => (
              <FormItem className="rounded-lg border p-3">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="repeat-appointment"
                    checked={field.value}
                    onCheckedChange={(value) => field.onChange(value === true)}
                  />
                  <label htmlFor="repeat-appointment" className="text-sm font-medium">
                    Repetir (sesiones recurrentes)
                  </label>
                </div>

                {field.value && (
                  <div className="mt-3 grid gap-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="everyWeeks"
                        render={({ field: weeksField }) => (
                          <FormItem>
                            <FormLabel>Se repite</FormLabel>
                            <Select
                              value={String(weeksField.value)}
                              onValueChange={(value) => weeksField.onChange(Number(value))}
                            >
                              <FormControl>
                                <SelectTrigger className="w-full">
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="1">Todas las semanas</SelectItem>
                                <SelectItem value="2">Cada 2 semanas</SelectItem>
                                <SelectItem value="3">Cada 3 semanas</SelectItem>
                                <SelectItem value="4">Cada 4 semanas</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="occurrences"
                        render={({ field: countField }) => (
                          <FormItem>
                            <FormLabel>Cantidad de sesiones</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                inputMode="numeric"
                                min={2}
                                max={60}
                                {...countField}
                                value={Number.isNaN(countField.value) ? '' : countField.value}
                                onChange={(event) =>
                                  countField.onChange(
                                    event.target.value === '' ? Number.NaN : Number(event.target.value),
                                  )
                                }
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="weekdays"
                      render={({ field: daysField }) => (
                        <FormItem>
                          <FormLabel>Días de la semana</FormLabel>
                          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Días de la semana">
                            {[1, 2, 3, 4, 5, 6, 7].map((day) => {
                              const selected = daysField.value.includes(day)
                              return (
                                <button
                                  key={day}
                                  type="button"
                                  aria-pressed={selected}
                                  aria-label={WEEKDAY_NAMES[day]}
                                  title={WEEKDAY_NAMES[day]}
                                  onClick={() =>
                                    daysField.onChange(
                                      selected
                                        ? daysField.value.filter((d) => d !== day)
                                        : [...daysField.value, day].sort(),
                                    )
                                  }
                                  className={cn(
                                    'size-9 rounded-md border text-sm font-medium transition-colors',
                                    selected
                                      ? 'border-primary bg-primary text-primary-foreground'
                                      : 'bg-background hover:bg-accent',
                                  )}
                                >
                                  {WEEKDAY_INITIALS[day]}
                                </button>
                              )
                            })}
                          </div>
                          <FormDescription>
                            Sin elegir ninguno, se repite el mismo día de la semana de la primera cita.
                          </FormDescription>
                        </FormItem>
                      )}
                    />

                    {series && (
                      <p className="rounded-md bg-muted px-3 py-2 text-sm">
                        Se agendarán <strong>{series.length} sesiones</strong>, desde el {formatDayLong(series[0])}{' '}
                        hasta el {formatDayLong(series[series.length - 1])}.
                      </p>
                    )}
                  </div>
                )}
              </FormItem>
            )}
          />

          {serverError && (
            <Alert variant="destructive">
              <CircleAlert />
              <AlertTitle>{serverError}</AlertTitle>
              {conflicts.length > 0 && (
                <AlertDescription>
                  <ul className="list-disc pl-4">
                    {conflicts.map((conflict) => (
                      <li key={conflict.date}>{conflictLabel(conflict)}</li>
                    ))}
                  </ul>
                </AlertDescription>
              )}
            </Alert>
          )}

          <DialogFooter>
            {canSkipConflicts && (
              <Button
                type="button"
                variant="outline"
                disabled={createAppointments.isPending}
                onClick={() => void form.handleSubmit((values) => submit(values, true))()}
              >
                Agendar solo las disponibles
              </Button>
            )}
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={createAppointments.isPending}>
              {createAppointments.isPending && <LoaderCircle className="animate-spin" />}
              {repeat ? 'Agendar serie' : 'Agendar cita'}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </>
  )
}
