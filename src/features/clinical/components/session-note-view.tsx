import { Lock } from 'lucide-react'
import { formatDateTime } from '@/lib/format'
import { useSessionTemplates } from '../hooks/use-clinical'
import type { SessionNote, TemplateField } from '../model/clinical.types'

function displayValue(field: TemplateField, value: string | number): string {
  if (field.type === 'scale') return `${value} / ${field.max ?? 10}`
  if (field.type === 'select') return field.options?.find((option) => option.value === value)?.label ?? String(value)
  return String(value)
}

/** Lectura de una sesión: campos de la plantilla, evolución, avance de objetivos y (solo si es suya) la nota privada. */
export function SessionNoteView({ note }: { note: SessionNote }) {
  const { data: templates } = useSessionTemplates()
  const fields = templates?.find((template) => template.profession === note.templateType)?.fields ?? []
  const filled = fields.filter((field) => note.template[field.key] !== undefined)

  return (
    <div className="grid gap-4 text-sm">
      {filled.length > 0 && (
        <dl className="grid gap-3 sm:grid-cols-2">
          {filled.map((field) => (
            <div key={field.key} className="grid gap-0.5">
              <dt className="text-muted-foreground">{field.label}</dt>
              <dd className="font-medium whitespace-pre-wrap">{displayValue(field, note.template[field.key])}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="grid gap-1">
        <h4 className="text-muted-foreground">Evolución</h4>
        <p className="whitespace-pre-wrap">{note.evolution}</p>
      </div>

      {note.goalProgress.length > 0 && (
        <div className="grid gap-1">
          <h4 className="text-muted-foreground">Avance de objetivos</h4>
          <ul className="grid gap-1">
            {note.goalProgress.map((entry) => (
              <li key={entry.goalId}>
                <span className="font-medium">{entry.goalDescription}</span>
                {entry.progressPercent !== null && <span> · {entry.progressPercent}%</span>}
                {entry.comment && <span className="text-muted-foreground"> · {entry.comment}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {note.isAuthor && note.privateNote && (
        <div className="grid gap-1 rounded-md border border-dashed p-3">
          <h4 className="flex items-center gap-1.5 text-muted-foreground">
            <Lock className="size-3.5" aria-hidden /> Tu nota privada (solo tú la ves)
          </h4>
          <p className="whitespace-pre-wrap">{note.privateNote}</p>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Registrada por {note.authorName} · {formatDateTime(note.updatedAt)}
      </p>
    </div>
  )
}
