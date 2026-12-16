import { CircleCheck, CircleX, RefreshCw } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useHealth } from '../hooks/use-health'

export function HealthStatusCard() {
  const { data, isPending, isError, refetch, isFetching } = useHealth()

  return (
    <Card aria-live="polite">
      <CardHeader>
        <CardTitle>Estado del sistema</CardTitle>
        <CardDescription>Conexión con la API y la base de datos.</CardDescription>
        <CardAction>
          <Button variant="outline" size="sm" onClick={() => void refetch()} disabled={isFetching}>
            <RefreshCw className={isFetching ? 'animate-spin' : undefined} aria-hidden />
            Verificar
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-3">
        {isPending && <Skeleton className="h-6 w-40" />}
        {isError && (
          <Badge variant="destructive">
            <CircleX /> Sin conexión con la API
          </Badge>
        )}
        {data && (
          <>
            <Badge variant="success">
              <CircleCheck /> API conectada
            </Badge>
            <Badge variant={data.database === 'up' ? 'success' : 'destructive'}>
              Base de datos: {data.database === 'up' ? 'disponible' : 'sin respuesta'}
            </Badge>
          </>
        )}
      </CardContent>
    </Card>
  )
}
