import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle, Pencil, Plus, Target } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
import { Textarea } from '@/components/ui/textarea'
import { getErrorMessage } from '@/core/http/api-error'
import { formatDate, formatDateTime } from '@/lib/format'
import { useCreateGoal, useUpdateGoal } from '../hooks/use-clinical'
import { GOAL_STATUS_BADGE, GOAL_STATUS_LABELS } from '../model/labels'
import type { Goal, GoalStatus } from '../model/clinical.types'

const goalSchema = z.object({
  description: z.string().trim().min(1, 'Describe el objetivo').max(500, 'Máximo 500 caracteres'),
  targetDate: z
    .string()
    .refine((value) => value === '' || /^\d{4}-\d{2}-\d{2}$/.test(value), 'Ingresa una fecha válida'),
})
type GoalFormValues = z.infer<typeof goalSchema>

const STATUS_ORDER: Record<GoalStatus, number> = { IN_PROGRESS: 0, PENDING: 1, ACHIEVED: 2, DISCARDED: 3 }

interface GoalsCardProps {
  patientId: string
  goals: Goal[]
  /** false si el paciente está archivado */
  canEdit: boolean
}

export function GoalsCard({ patientId, goals, canEdit }: GoalsCardProps) {
  const updateGoal = useUpdateGoal()
  const [dialog, setDialog] = useState<{ open: boolean; goal?: Goal }>({ open: false })
  const sorted = [...goals].sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status])

  function changeStatus(goal: Goal, status: GoalStatus) {
    updateGoal.mutate(
      { id: goal.id, status },
      {
        onSuccess: () => toast.success('Objetivo actualizado'),
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Objetivos terapéuticos</CardTitle>
        <CardDescription>Lo que se busca lograr con el paciente. El avance se registra en cada sesión.</CardDescription>
        {canEdit && (
          <CardAction>
            <Button size="sm" onClick={() => setDialog({ open: true })}>
              <Plus aria-hidden /> Agregar
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="grid gap-3">
        {sorted.length === 0 && <p className="text-sm text-muted-foreground">Aún no hay objetivos definidos.</p>}

        {sorted.map((goal) => (
          <div key={goal.id} className="grid gap-2 rounded-lg border p-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="flex items-start gap-2 text-sm font-medium">
                <Target className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                <span className={goal.status === 'DISCARDED' ? 'text-muted-foreground line-through' : undefined}>
                  {goal.description}
                </span>
              </p>
              <div className="flex items-center gap-2">
                {canEdit ? (
                  <Select value={goal.status} onValueChange={(value) => changeStatus(goal, value as GoalStatus)}>
                    <SelectTrigger size="sm" className="w-36" aria-label="Estado del objetivo">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.keys(GOAL_STATUS_LABELS) as GoalStatus[]).map((status) => (
                        <SelectItem key={status} value={status}>
                          {GOAL_STATUS_LABELS[status]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge variant={GOAL_STATUS_BADGE[goal.status]}>{GOAL_STATUS_LABELS[goal.status]}</Badge>
                )}
                {canEdit && (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-8"
                    aria-label="Editar objetivo"
                    onClick={() => setDialog({ open: true, goal })}
                  >
                    <Pencil aria-hidden />
                  </Button>
                )}
              </div>
            </div>

            {goal.latestProgressPercent !== null && (
              <div className="flex items-center gap-3">
                <div
                  className="h-2 flex-1 rounded-full bg-muted"
                  role="progressbar"
                  aria-label="Avance del objetivo"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={goal.latestProgressPercent}
                >
                  <div className="h-full rounded-full bg-primary" style={{ width: `${goal.latestProgressPercent}%` }} />
                </div>
                <span className="w-10 text-right text-xs tabular-nums text-muted-foreground">
                  {goal.latestProgressPercent}%
                </span>
              </div>
            )}

            <p className="text-xs text-muted-foreground">
              Desde {formatDate(goal.startDate)}
              {goal.targetDate && ` · Meta: ${formatDate(goal.targetDate)}`}
              {goal.achievedAt && ` · Logrado el ${formatDateTime(goal.achievedAt)}`}
            </p>
          </div>
        ))}
      </CardContent>

      <Dialog open={dialog.open} onOpenChange={(open) => setDialog((current) => ({ ...current, open }))}>
        <DialogContent>
          <GoalForm patientId={patientId} goal={dialog.goal} onDone={() => setDialog({ open: false })} />
        </DialogContent>
      </Dialog>
    </Card>
  )
}

function GoalForm({ patientId, goal, onDone }: { patientId: string; goal?: Goal; onDone: () => void }) {
  const createGoal = useCreateGoal(patientId)
  const updateGoal = useUpdateGoal()
  const form = useForm<GoalFormValues>({
    resolver: zodResolver(goalSchema),
    defaultValues: { description: goal?.description ?? '', targetDate: goal?.targetDate ?? '' },
  })
  const pending = createGoal.isPending || updateGoal.isPending

  function onSubmit(values: GoalFormValues) {
    const callbacks = {
      onSuccess: () => {
        toast.success(goal ? 'Objetivo actualizado' : 'Objetivo creado')
        onDone()
      },
      onError: (error: unknown) => toast.error(getErrorMessage(error, 'No se pudo guardar el objetivo')),
    }
    if (goal) {
      updateGoal.mutate(
        { id: goal.id, description: values.description, targetDate: values.targetDate || null },
        callbacks,
      )
    } else {
      createGoal.mutate({ description: values.description, targetDate: values.targetDate || null }, callbacks)
    }
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>{goal ? 'Editar objetivo' : 'Nuevo objetivo terapéutico'}</DialogTitle>
        <DialogDescription>Describe qué se busca lograr y, si quieres, una fecha meta.</DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4" noValidate>
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Objetivo</FormLabel>
                <FormControl>
                  <Textarea rows={3} placeholder="Ej: Subir escaleras sin dolor" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="targetDate"
            render={({ field }) => (
              <FormItem className="sm:max-w-xs">
                <FormLabel>Fecha meta (opcional)</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onDone}>
              Cancelar
            </Button>
            <Button type="submit" disabled={pending}>
              {pending && <LoaderCircle className="animate-spin" />}
              Guardar
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </>
  )
}
