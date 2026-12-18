import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { getErrorMessage } from '@/core/http/api-error'
import { formatClinicTime, formatDayMonth, toClinicMoment } from '@/lib/clinic-time'
import { useCreateTimeBlock, useDeleteTimeBlock } from '../hooks/use-agenda'
import { timeBlockFormSchema, type TimeBlockFormValues } from '../model/agenda.schemas'
import type { Professional, TimeBlock } from '../model/agenda.types'

const ALL = 'ALL'

interface CreateTimeBlockDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  professionals: Professional[]
  defaultProfessionalId?: string
  /** Un profesional solo puede bloquear su propia agenda. */
  lockedProfessionalId?: string
  defaultDate: string
}

export function CreateTimeBlockDialog(props: CreateTimeBlockDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent>
        <TimeBlockFormBody {...props} />
      </DialogContent>
    </Dialog>
  )
}

function TimeBlockFormBody({
  onOpenChange,
  professionals,
  defaultProfessionalId,
  lockedProfessionalId,
  defaultDate,
}: CreateTimeBlockDialogProps) {
  const createBlock = useCreateTimeBlock()
  const initialScope = lockedProfessionalId ?? defaultProfessionalId ?? ALL
  const emptyForm: TimeBlockFormValues = {
    professionalId: initialScope,
    allDay: true,
    startDate: defaultDate,
    endDate: '',
    startTime: '13:00',
    endTime: '14:00',
    reason: '',
  }
  const form = useForm<TimeBlockFormValues>({
    resolver: zodResolver(timeBlockFormSchema),
    defaultValues: emptyForm,
  })
  const allDay = useWatch({ control: form.control, name: 'allDay' })

  function onSubmit(values: TimeBlockFormValues) {
    createBlock.mutate(
      {
        professionalId: values.professionalId === ALL ? null : values.professionalId,
        startDate: values.startDate,
        allDay: values.allDay,
        ...(values.allDay
          ? { endDate: values.endDate || values.startDate }
          : { startTime: values.startTime, endTime: values.endTime }),
        reason: values.reason,
      },
      {
        onSuccess: ({ affectedAppointments }) => {
          toast.success('Horario bloqueado')
          if (affectedAppointments > 0) {
            toast.warning(
              `Ya hay ${affectedAppointments} ${affectedAppointments === 1 ? 'cita agendada' : 'citas agendadas'} en ese horario. No se cancelan solas: reprográmalas o cancélalas.`,
              { duration: 10000 },
            )
          }
          onOpenChange(false)
        },
        onError: (error) => toast.error(getErrorMessage(error, 'No se pudo bloquear el horario')),
      },
    )
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Bloquear horario</DialogTitle>
        <DialogDescription>
          Para vacaciones, reuniones, feriados o cierres. No se podrá agendar en ese horario.
        </DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4" noValidate>
          <FormField
            control={form.control}
            name="professionalId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Aplica a</FormLabel>
                <Select value={field.value} onValueChange={field.onChange} disabled={!!lockedProfessionalId}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {!lockedProfessionalId && <SelectItem value={ALL}>Toda la consulta (feriado, cierre)</SelectItem>}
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

          <FormField
            control={form.control}
            name="allDay"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="block-all-day"
                    checked={field.value}
                    onCheckedChange={(v) => field.onChange(v === true)}
                  />
                  <label htmlFor="block-all-day" className="text-sm font-medium">
                    Día(s) completo(s)
                  </label>
                </div>
              </FormItem>
            )}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="startDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{allDay ? 'Desde' : 'Fecha'}</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {allDay ? (
              <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hasta (opcional)</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="startTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Desde</FormLabel>
                      <FormControl>
                        <Input type="time" step={300} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="endTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Hasta</FormLabel>
                      <FormControl>
                        <Input type="time" step={300} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}
          </div>

          <FormField
            control={form.control}
            name="reason"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Motivo</FormLabel>
                <FormControl>
                  <Input placeholder="Ej: Vacaciones, Feriado, Reunión" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={createBlock.isPending}>
              {createBlock.isPending && <LoaderCircle className="animate-spin" />}
              Bloquear
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </>
  )
}

interface TimeBlockDetailsDialogProps {
  block: TimeBlock | null
  /** false si el usuario no puede quitar este bloqueo. */
  canDelete: boolean
  onClose: () => void
}

export function TimeBlockDetailsDialog({ block, canDelete, onClose }: TimeBlockDetailsDialogProps) {
  const deleteBlock = useDeleteTimeBlock()

  function remove() {
    if (!block) return
    deleteBlock.mutate(block.id, {
      onSuccess: () => {
        toast.success('Bloqueo eliminado')
        onClose()
      },
      onError: (error) => toast.error(getErrorMessage(error)),
    })
  }

  const start = block && toClinicMoment(block.startsAt)
  const end = block && toClinicMoment(block.endsAt)

  return (
    <Dialog open={block !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        {block && start && end && (
          <>
            <DialogHeader>
              <DialogTitle>{block.reason}</DialogTitle>
              <DialogDescription>
                {block.professionalName ? `Agenda de ${block.professionalName}` : 'Toda la consulta'} ·{' '}
                {formatDayMonth(start.date)} {formatClinicTime(block.startsAt)} → {formatDayMonth(end.date)}{' '}
                {formatClinicTime(block.endsAt)}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={onClose}>
                Cerrar
              </Button>
              {canDelete && (
                <Button variant="destructive" onClick={remove} disabled={deleteBlock.isPending}>
                  Quitar bloqueo
                </Button>
              )}
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
