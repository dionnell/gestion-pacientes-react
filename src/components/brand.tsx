import { Activity } from 'lucide-react'

export function Brand() {
  return (
    <span className="inline-flex items-center gap-2 font-semibold text-primary">
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Activity className="size-4" aria-hidden />
      </span>
      Pacientes
    </span>
  )
}
