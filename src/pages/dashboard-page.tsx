import { Building2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { PROFESSION_LABELS, ROLE_LABELS, useAuth } from '@/features/auth'
import { HealthStatusCard } from '@/features/health'

export function DashboardPage() {
  const { user } = useAuth()
  if (!user) return null

  return (
    <div className="grid gap-6">
      <div className="grid gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">Hola, {user.firstName}</h1>
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Badge variant="secondary">{ROLE_LABELS[user.role]}</Badge>
          {user.profession && <Badge variant="outline">{PROFESSION_LABELS[user.profession]}</Badge>}
          <span className="inline-flex items-center gap-1.5">
            <Building2 className="size-4" aria-hidden /> {user.organization.name}
          </span>
        </div>
      </div>
      <HealthStatusCard />
    </div>
  )
}
