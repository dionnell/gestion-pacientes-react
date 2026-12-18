import { Search, UserRound, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { usePatients } from '@/features/patients'

interface PatientPickerProps {
  value: string
  onChange: (patientId: string) => void
  invalid?: boolean
}

/** Busca entre los pacientes activos y permite elegir uno. */
export function PatientPicker({ value, onChange, invalid }: PatientPickerProps) {
  const [search, setSearch] = useState('')
  const [selectedName, setSelectedName] = useState('')
  const debounced = useDebouncedValue(search.trim())
  const { data, isFetching } = usePatients({
    search: debounced,
    status: 'ACTIVE',
    page: 1,
  })

  if (value) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-md border bg-muted/40 px-3 py-2 text-sm">
        <span className="flex items-center gap-2 font-medium">
          <UserRound className="size-4 text-muted-foreground" aria-hidden /> {selectedName || 'Paciente elegido'}
        </span>
        <Button type="button" variant="ghost" size="sm" onClick={() => onChange('')}>
          <X aria-hidden /> Cambiar
        </Button>
      </div>
    )
  }

  return (
    <div className="grid gap-2">
      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          type="search"
          className="pl-9"
          placeholder="Buscar paciente por nombre, correo o teléfono"
          aria-label="Buscar paciente"
          aria-invalid={invalid}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>
      <ul className="max-h-44 overflow-y-auto rounded-md border" aria-busy={isFetching}>
        {data?.items.length === 0 && (
          <li className="px-3 py-2 text-sm text-muted-foreground">No hay pacientes que coincidan.</li>
        )}
        {data?.items.map((patient) => (
          <li key={patient.id}>
            <button
              type="button"
              className="w-full px-3 py-2 text-left text-sm hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
              onClick={() => {
                setSelectedName(`${patient.lastName}, ${patient.firstName}`)
                onChange(patient.id)
              }}
            >
              {patient.lastName}, {patient.firstName}
              {patient.phone && <span className="ml-2 text-muted-foreground">{patient.phone}</span>}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
