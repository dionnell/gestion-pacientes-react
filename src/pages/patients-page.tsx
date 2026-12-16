import { UserRoundPlus } from 'lucide-react'
import { useCallback, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { PatientsList, type PatientSearchParams, type PatientStatusFilter } from '@/features/patients'

const STATUSES: PatientStatusFilter[] = ['ACTIVE', 'ARCHIVED', 'ALL']

export function PatientsPage() {
  // La búsqueda, el filtro y la página viven en la URL: se pueden compartir y funcionan con "atrás".
  const [searchParams, setSearchParams] = useSearchParams()

  const params = useMemo<PatientSearchParams>(() => {
    const status = searchParams.get('status') as PatientStatusFilter | null
    const page = Number(searchParams.get('page'))
    return {
      search: searchParams.get('q') ?? '',
      status: status && STATUSES.includes(status) ? status : 'ACTIVE',
      page: Number.isInteger(page) && page >= 1 ? page : 1,
    }
  }, [searchParams])

  const update = useCallback(
    (changes: Partial<PatientSearchParams>) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current)
          const merged = { ...params, ...changes }
          if (merged.search) next.set('q', merged.search)
          else next.delete('q')
          if (merged.status !== 'ACTIVE') next.set('status', merged.status)
          else next.delete('status')
          if (merged.page > 1) next.set('page', String(merged.page))
          else next.delete('page')
          return next
        },
        { replace: true },
      )
    },
    [params, setSearchParams],
  )

  const handleSearchChange = useCallback((search: string) => update({ search, page: 1 }), [update])

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Pacientes</h1>
          <p className="text-sm text-muted-foreground">Busca, registra y revisa a tus pacientes.</p>
        </div>
        <Button asChild>
          <Link to="/patients/new">
            <UserRoundPlus /> Nuevo paciente
          </Link>
        </Button>
      </div>
      <Card>
        <CardContent>
          <PatientsList
            params={params}
            onSearchChange={handleSearchChange}
            onStatusChange={(status) => update({ status, page: 1 })}
            onPageChange={(page) => update({ page })}
          />
        </CardContent>
      </Card>
    </div>
  )
}
