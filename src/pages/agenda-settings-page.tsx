import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/features/auth'
import { ProfessionalSettingsForm, useProfessionals } from '@/features/agenda'

export function AgendaSettingsPage() {
  const { user } = useAuth()
  const { data: professionals, isPending } = useProfessionals()
  const [chosenId, setChosenId] = useState<string | null>(null)

  if (!user) return null
  if (isPending) return <Skeleton className="h-96 w-full max-w-3xl" />

  // Un profesional configura su propia agenda; el administrador elige a quién.
  const isProfessionalUser = user.role === 'PROFESSIONAL'
  const available = isProfessionalUser ? (professionals ?? []).filter((p) => p.id === user.id) : (professionals ?? [])
  const selected = available.find((p) => p.id === chosenId) ?? available.find((p) => p.id === user.id) ?? available[0]

  return (
    <div className="grid max-w-3xl gap-6">
      <Button asChild variant="ghost" size="sm" className="justify-self-start">
        <Link to="/agenda">
          <ArrowLeft aria-hidden /> Agenda
        </Link>
      </Button>
      <div className="grid gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Horario y duración de las citas</h1>
        <p className="text-sm text-muted-foreground">Cada profesional define cuánto dura su cita y cuándo atiende.</p>
      </div>

      {!selected ? (
        <p className="text-sm text-muted-foreground">No hay profesionales para configurar.</p>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>
              {selected.firstName} {selected.lastName}
            </CardTitle>
            <CardDescription>Los cambios aplican a las citas que se agenden desde ahora.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6">
            {available.length > 1 && (
              <Select value={selected.id} onValueChange={setChosenId}>
                <SelectTrigger className="w-full sm:w-72" aria-label="Profesional">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {available.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.firstName} {p.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <ProfessionalSettingsForm key={selected.id} professional={selected} />
          </CardContent>
        </Card>
      )}
    </div>
  )
}
