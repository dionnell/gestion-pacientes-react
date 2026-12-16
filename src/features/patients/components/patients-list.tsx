import { ChevronLeft, ChevronRight, Search, UserRoundPlus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { calculateAge } from '@/lib/format'
import { usePatients } from '../hooks/use-patients'
import type { PatientSearchParams, PatientStatusFilter } from '../model/patients.types'

const STATUS_OPTIONS: Record<PatientStatusFilter, string> = {
  ACTIVE: 'Activos',
  ARCHIVED: 'Archivados',
  ALL: 'Todos',
}

interface PatientsListProps {
  params: PatientSearchParams
  onSearchChange: (search: string) => void
  onStatusChange: (status: PatientStatusFilter) => void
  onPageChange: (page: number) => void
}

export function PatientsList({ params, onSearchChange, onStatusChange, onPageChange }: PatientsListProps) {
  const [searchText, setSearchText] = useState(params.search)
  const debouncedSearch = useDebouncedValue(searchText)
  const { data, isPending, isError, isPlaceholderData } = usePatients(params)

  // La búsqueda se aplica cuando el usuario deja de escribir.
  useEffect(() => {
    if (debouncedSearch.trim() !== params.search) onSearchChange(debouncedSearch.trim())
  }, [debouncedSearch, params.search, onSearchChange])

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1

  return (
    <div className="grid gap-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            type="search"
            className="pl-9"
            placeholder="Buscar por nombre, correo o teléfono"
            aria-label="Buscar pacientes"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
          />
        </div>
        <Select value={params.status} onValueChange={(value) => onStatusChange(value as PatientStatusFilter)}>
          <SelectTrigger className="w-full sm:w-40" aria-label="Estado">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(STATUS_OPTIONS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isPending && (
        <div className="grid gap-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      )}

      {isError && <p className="text-sm text-destructive">No se pudieron cargar los pacientes.</p>}

      {data && data.items.length === 0 && (
        <div className="grid justify-items-center gap-3 rounded-lg border border-dashed py-12 text-center">
          <p className="text-muted-foreground">
            {params.search ? 'No hay pacientes que coincidan con tu búsqueda.' : 'Aún no hay pacientes en esta lista.'}
          </p>
          {!params.search && params.status === 'ACTIVE' && (
            <Button asChild>
              <Link to="/patients/new">
                <UserRoundPlus /> Registrar el primero
              </Link>
            </Button>
          )}
        </div>
      )}

      {data && data.items.length > 0 && (
        <div className={isPlaceholderData ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Paciente</TableHead>
                <TableHead className="hidden sm:table-cell">Teléfono</TableHead>
                <TableHead className="hidden md:table-cell">Edad</TableHead>
                <TableHead>Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.items.map((patient) => (
                <TableRow key={patient.id}>
                  <TableCell>
                    <Link
                      to={`/patients/${patient.id}`}
                      className="font-medium text-primary underline-offset-4 hover:underline"
                    >
                      {patient.lastName}, {patient.firstName}
                    </Link>
                    {patient.email && <div className="text-xs text-muted-foreground">{patient.email}</div>}
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground sm:table-cell">{patient.phone ?? '—'}</TableCell>
                  <TableCell className="hidden text-muted-foreground md:table-cell">
                    {patient.birthDate ? `${calculateAge(patient.birthDate)} años` : '—'}
                  </TableCell>
                  <TableCell>
                    <Badge variant={patient.status === 'ACTIVE' ? 'success' : 'outline'}>
                      {patient.status === 'ACTIVE' ? 'Activo' : 'Archivado'}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
            <span>
              {data.total} {data.total === 1 ? 'paciente' : 'pacientes'}
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={params.page <= 1}
                onClick={() => onPageChange(params.page - 1)}
              >
                <ChevronLeft aria-hidden /> Anterior
              </Button>
              <span>
                Página {data.page} de {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={params.page >= totalPages}
                onClick={() => onPageChange(params.page + 1)}
              >
                Siguiente <ChevronRight aria-hidden />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
