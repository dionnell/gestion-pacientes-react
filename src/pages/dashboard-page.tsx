import { Building2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { PROFESSION_LABELS, ROLE_LABELS, useAuth } from '@/features/auth'
import { TodayAppointments } from '@/features/agenda'
import { HealthStatusCard } from '@/features/health'

export function DashboardPage() {
  const { user } = useAuth()
  if (!user) return null

  return (
    <div className="grid gap-6">
      <div className="flex items-center gap-4">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Building2 className="size-7" aria-hidden />
        </span>
        <div className="grid min-w-0 gap-1">
          <h1 className="text-3xl font-bold tracking-tight break-words sm:text-4xl">{user.organization.name}</h1>
          <div className="flex flex-wrap items-center gap-2 text-base text-muted-foreground">
            <span>Hola, {user.firstName}</span>
            <Badge variant="secondary">{ROLE_LABELS[user.role]}</Badge>
            {user.profession && <Badge variant="outline">{PROFESSION_LABELS[user.profession]}</Badge>}
          </div>
        </div>
      </div>
      <TodayAppointments />
      <HealthStatusCard />
    </div>
  )
}
