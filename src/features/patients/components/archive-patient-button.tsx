import { ArchiveRestore, Archive } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { getErrorMessage } from '@/core/http/api-error'
import { useSetPatientArchived } from '../hooks/use-patients'
import type { Patient } from '../model/patients.types'

/** Los pacientes no se borran: se archivan (y se pueden restaurar). */
export function ArchivePatientButton({ patient }: { patient: Patient }) {
  const setArchived = useSetPatientArchived(patient.id)
  const [open, setOpen] = useState(false)
  const isArchived = patient.status === 'ARCHIVED'

  function change(archived: boolean) {
    setArchived.mutate(archived, {
      onSuccess: () => {
        toast.success(archived ? 'Paciente archivado' : 'Paciente restaurado')
        setOpen(false)
      },
      onError: (error) => toast.error(getErrorMessage(error)),
    })
  }

  if (isArchived) {
    return (
      <Button variant="outline" onClick={() => change(false)} disabled={setArchived.isPending}>
        <ArchiveRestore aria-hidden /> Restaurar
      </Button>
    )
  }

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Archive aria-hidden /> Archivar
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Archivar a {patient.firstName} {patient.lastName}?</DialogTitle>
            <DialogDescription>
              Dejará de aparecer en la lista de activos y no se podrá editar. No se borra nada: puedes restaurarlo cuando quieras.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={() => change(true)} disabled={setArchived.isPending}>
              Archivar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
