import { CircleCheck, CircleDashed, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { getErrorMessage } from '@/core/http/api-error'
import { formatDateTime } from '@/lib/format'
import { useConsentTemplates, useRecordConsent } from '../hooks/use-patients'
import { CONSENT_LABELS, CONSENT_STATE_LABELS } from '../model/labels'
import type { ConsentState, ConsentType, PatientDetail } from '../model/patients.types'

const STATE_ICON: Record<ConsentState, typeof CircleCheck> = {
  VALID: CircleCheck,
  OUTDATED: TriangleAlert,
  MISSING: CircleDashed,
}

const STATE_BADGE: Record<ConsentState, 'success' | 'destructive' | 'outline'> = {
  VALID: 'success',
  OUTDATED: 'destructive',
  MISSING: 'outline',
}

export function ConsentCard({ patient }: { patient: PatientDetail }) {
  const { data: templates } = useConsentTemplates()
  const recordConsent = useRecordConsent(patient.id)
  const [pending, setPending] = useState<ConsentType | null>(null)
  const isArchived = patient.status === 'ARCHIVED'
  const template = templates?.find((item) => item.type === pending)

  function confirm() {
    if (!pending) return
    recordConsent.mutate(pending, {
      onSuccess: () => {
        toast.success('Consentimiento registrado')
        setPending(null)
      },
      onError: (error) => toast.error(getErrorMessage(error, 'No se pudo registrar el consentimiento')),
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Consentimiento informado</CardTitle>
        <CardDescription>Quedan registrados la fecha, la versión aceptada y quién lo registró.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5">
        <ul className="grid gap-3">
          {patient.consentStatus.map((status) => {
            const Icon = STATE_ICON[status.state]
            return (
              <li key={status.type} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3">
                <div className="flex items-start gap-3">
                  <Icon className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden />
                  <div>
                    <p className="text-sm font-medium">{CONSENT_LABELS[status.type]}</p>
                    <p className="text-xs text-muted-foreground">
                      {status.acceptedAt
                        ? `Versión ${status.acceptedVersion} · ${formatDateTime(status.acceptedAt)}`
                        : `Versión vigente: ${status.currentVersion}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={STATE_BADGE[status.state]}>{CONSENT_STATE_LABELS[status.state]}</Badge>
                  {status.state !== 'VALID' && !isArchived && (
                    <Button size="sm" variant="outline" onClick={() => setPending(status.type)}>
                      Registrar
                    </Button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>

        {patient.consents.length > 0 && (
          <div className="grid gap-2">
            <h3 className="text-sm font-medium">Historial</h3>
            <ul className="grid gap-1.5 text-sm text-muted-foreground">
              {patient.consents.map((consent) => (
                <li key={consent.id}>
                  {CONSENT_LABELS[consent.type]} · v{consent.version} · {formatDateTime(consent.acceptedAt)}
                  {consent.recordedBy && <> · registrado por {consent.recordedBy}</>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>

      <Dialog open={pending !== null} onOpenChange={(open) => !open && setPending(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{template?.title ?? 'Consentimiento'}</DialogTitle>
            <DialogDescription>
              Versión {template?.version}. Léelo con el paciente y registra solo si lo aceptó.
            </DialogDescription>
          </DialogHeader>
          <p className="rounded-md bg-muted p-3 text-sm leading-relaxed">{template?.text}</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPending(null)}>
              Cancelar
            </Button>
            <Button onClick={confirm} disabled={recordConsent.isPending}>
              El paciente lo aceptó
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
