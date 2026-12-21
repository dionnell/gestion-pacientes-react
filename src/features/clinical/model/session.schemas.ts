import { z } from 'zod'
import type { Goal, SaveSessionInput, SessionNote, SessionTemplate } from './clinical.types'

const MAX_NOTE = 10_000

export interface SessionFormValues {
  evolution: string
  privateNote: string
  /** Un texto por campo de la plantilla (las escalas se convierten a número al guardar). */
  template: Record<string, string>
  goals: Record<string, { progress: string; comment: string }>
}

/** Las reglas replican las de la API (la API siempre vuelve a validar). */
export function buildSessionSchema(template: SessionTemplate) {
  const templateShape: Record<string, z.ZodType<string>> = {}
  for (const field of template.fields) {
    if (field.type === 'scale') {
      const min = field.min ?? 0
      const max = field.max ?? 10
      templateShape[field.key] = z
        .string()
        .refine(
          (value) =>
            value.trim() === '' || (/^-?\d+$/.test(value.trim()) && Number(value) >= min && Number(value) <= max),
          `Ingresa un número entero entre ${min} y ${max}`,
        )
    } else if (field.type === 'select') {
      templateShape[field.key] = z.string()
    } else {
      const max = field.maxLength ?? (field.type === 'text' ? 200 : 2000)
      templateShape[field.key] = z.string().max(max, `Máximo ${max} caracteres`)
    }
  }

  return z.object({
    evolution: z
      .string()
      .trim()
      .min(1, 'Escribe la evolución de la sesión')
      .max(MAX_NOTE, `Máximo ${MAX_NOTE} caracteres`),
    privateNote: z.string().max(MAX_NOTE, `Máximo ${MAX_NOTE} caracteres`),
    template: z.object(templateShape),
    goals: z.record(
      z.string(),
      z.object({
        progress: z
          .string()
          .refine(
            (value) => value.trim() === '' || (/^\d+$/.test(value.trim()) && Number(value) <= 100),
            'Ingresa un número entre 0 y 100',
          ),
        comment: z.string().max(500, 'Máximo 500 caracteres'),
      }),
    ),
  })
}

export function defaultSessionValues(
  template: SessionTemplate,
  goals: Goal[],
  note: SessionNote | null,
): SessionFormValues {
  const templateValues: Record<string, string> = {}
  for (const field of template.fields) templateValues[field.key] = String(note?.template[field.key] ?? '')

  const goalValues: SessionFormValues['goals'] = {}
  for (const goal of goals) {
    const entry = note?.goalProgress.find((item) => item.goalId === goal.id)
    goalValues[goal.id] = {
      progress:
        entry?.progressPercent !== null && entry?.progressPercent !== undefined ? String(entry.progressPercent) : '',
      comment: entry?.comment ?? '',
    }
  }
  return {
    evolution: note?.evolution ?? '',
    privateNote: note?.privateNote ?? '',
    template: templateValues,
    goals: goalValues,
  }
}

/** Del formulario (todo texto) a lo que espera la API. */
export function toSaveInput(template: SessionTemplate, values: SessionFormValues): SaveSessionInput {
  const templateData: Record<string, string | number> = {}
  for (const field of template.fields) {
    const raw = (values.template[field.key] ?? '').trim()
    if (!raw) continue
    templateData[field.key] = field.type === 'scale' ? Number(raw) : raw
  }

  const goalProgress = Object.entries(values.goals)
    .map(([goalId, entry]) => ({
      goalId,
      progressPercent: entry.progress.trim() === '' ? null : Number(entry.progress),
      comment: entry.comment.trim() || null,
    }))
    .filter((entry) => entry.progressPercent !== null || entry.comment !== null)

  return {
    evolution: values.evolution.trim(),
    privateNote: values.privateNote.trim() || null,
    template: templateData,
    goalProgress,
  }
}
