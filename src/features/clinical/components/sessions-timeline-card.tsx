import { CircleCheck, Lock, NotebookPen, Target } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDateTime } from '@/lib/format'
import { PROFESSION_SHORT_LABELS } from '../model/labels'
import type { Goal, SessionNote } from '../model/clinical.types'
import { SessionNoteView } from './session-note-view'

type TimelineEvent =
  | { kind: 'session'; at: string; note: SessionNote }
  | { kind: 'goal-created'; at: string; goal: Goal }
  | { kind: 'goal-achieved'; at: string; goal: Goal }

/** Une sesiones y hitos de los objetivos en una sola línea de tiempo, de lo más reciente a lo más antiguo. */
function buildTimeline(sessions: SessionNote[], goals: Goal[]): TimelineEvent[] {
  const events: TimelineEvent[] = [
    ...sessions.map((note): TimelineEvent => ({ kind: 'session', at: note.appointmentStartsAt, note })),
    ...goals.map((goal): TimelineEvent => ({ kind: 'goal-created', at: goal.createdAt, goal })),
    ...goals
      .filter((goal) => goal.achievedAt)
      .map((goal): TimelineEvent => ({ kind: 'goal-achieved', at: goal.achievedAt as string, goal })),
  ]
  return events.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
}

export function SessionsTimelineCard({ sessions, goals }: { sessions: SessionNote[]; goals: Goal[] }) {
  const events = useMemo(() => buildTimeline(sessions, goals), [sessions, goals])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Línea de tiempo</CardTitle>
        <CardDescription>Sesiones y objetivos del paciente, de lo más reciente a lo más antiguo.</CardDescription>
      </CardHeader>
      <CardContent>
        {events.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Aún no hay sesiones registradas. Se registran desde la agenda, abriendo una cita y eligiendo "Ficha de la
            sesión".
          </p>
        ) : (
          <ol className="grid gap-5 border-l pl-5">
            {events.map((event) => (
              <li
                key={`${event.kind}-${event.kind === 'session' ? event.note.id : event.goal.id}`}
                className="relative"
              >
                <span className="absolute top-1 -left-[1.62rem] flex size-5 items-center justify-center rounded-full border bg-card text-muted-foreground">
                  {event.kind === 'session' && <NotebookPen className="size-3" aria-hidden />}
                  {event.kind === 'goal-created' && <Target className="size-3" aria-hidden />}
                  {event.kind === 'goal-achieved' && <CircleCheck className="size-3 text-success" aria-hidden />}
                </span>
                <p className="text-xs text-muted-foreground">{formatDateTime(event.at)}</p>
                {event.kind === 'session' ? (
                  <TimelineSession note={event.note} />
                ) : (
                  <p className="text-sm">
                    {event.kind === 'goal-created' ? 'Nuevo objetivo: ' : 'Objetivo logrado: '}
                    <span className="font-medium">{event.goal.description}</span>
                  </p>
                )}
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  )
}

function TimelineSession({ note }: { note: SessionNote }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-medium">Sesión</span>
        {note.templateType && <Badge variant="outline">{PROFESSION_SHORT_LABELS[note.templateType]}</Badge>}
        <span className="text-muted-foreground">con {note.authorName}</span>
        {note.isAuthor && note.privateNote && (
          <Badge variant="secondary">
            <Lock aria-hidden /> Con nota privada
          </Badge>
        )}
      </div>

      {open ? (
        <div className="rounded-md border p-3">
          <SessionNoteView note={note} />
        </div>
      ) : (
        <p className="line-clamp-2 text-sm whitespace-pre-wrap text-muted-foreground">{note.evolution}</p>
      )}

      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => setOpen((current) => !current)}>
          {open ? 'Ocultar detalle' : 'Ver detalle'}
        </Button>
        <Button asChild size="sm" variant="ghost">
          <Link to={`/appointments/${note.appointmentId}/session`}>Abrir sesión</Link>
        </Button>
      </div>
    </div>
  )
}
