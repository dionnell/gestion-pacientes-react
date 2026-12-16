import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { CreateUserForm, UsersTable } from '@/features/users'

export function UsersPage() {
  return (
    <div className="grid gap-6">
      <div className="grid gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Equipo</h1>
        <p className="text-sm text-muted-foreground">Profesionales y secretaría de tu organización.</p>
      </div>
      <Card>
        <CardContent>
          <UsersTable />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Agregar usuario</CardTitle>
          <CardDescription>Crea una cuenta para un profesional o para secretaría.</CardDescription>
        </CardHeader>
        <CardContent>
          <CreateUserForm />
        </CardContent>
      </Card>
    </div>
  )
}
