import { CircleAlert } from 'lucide-react'
import { toast } from 'sonner'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { getErrorMessage } from '@/core/http/api-error'
import { PROFESSION_LABELS, ROLE_LABELS, useAuth } from '@/features/auth'
import { useSetUserActive, useUsers } from '../hooks/use-users'

export function UsersTable() {
  const { user: currentUser } = useAuth()
  const { data: users, isPending, isError } = useUsers()
  const setActive = useSetUserActive()

  if (isPending) {
    return (
      <div className="grid gap-2">
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-full" />
      </div>
    )
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <CircleAlert />
        <AlertDescription>No se pudieron cargar los usuarios.</AlertDescription>
      </Alert>
    )
  }

  function toggle(id: string, isActive: boolean) {
    setActive.mutate(
      { id, isActive },
      {
        onSuccess: () => toast.success(isActive ? 'Usuario activado' : 'Usuario desactivado'),
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nombre</TableHead>
          <TableHead>Correo</TableHead>
          <TableHead>Rol</TableHead>
          <TableHead>Estado</TableHead>
          <TableHead className="text-right">
            <span className="sr-only">Acciones</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map((u) => (
          <TableRow key={u.id}>
            <TableCell className="font-medium">
              {u.firstName} {u.lastName}
            </TableCell>
            <TableCell className="text-muted-foreground">{u.email}</TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{ROLE_LABELS[u.role]}</Badge>
                {u.profession && <Badge variant="outline">{PROFESSION_LABELS[u.profession]}</Badge>}
              </div>
            </TableCell>
            <TableCell>
              <Badge variant={u.isActive ? 'success' : 'outline'}>{u.isActive ? 'Activo' : 'Inactivo'}</Badge>
            </TableCell>
            <TableCell className="text-right">
              {u.id !== currentUser?.id && (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={setActive.isPending}
                  onClick={() => toggle(u.id, !u.isActive)}
                >
                  {u.isActive ? 'Desactivar' : 'Activar'}
                </Button>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
