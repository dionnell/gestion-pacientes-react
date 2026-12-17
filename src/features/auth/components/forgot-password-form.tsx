import { zodResolver } from '@hookform/resolvers/zod'
import { CircleAlert, CircleCheck, LoaderCircle } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { getErrorMessage } from '@/core/http/api-error'
import { authApi } from '../api/auth.api'
import { forgotPasswordSchema, type ForgotPasswordValues } from '../model/auth.schemas'

export function ForgotPasswordForm() {
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [serverError, setServerError] = useState<string | null>(null)
  const form = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  })

  async function onSubmit({ email }: ForgotPasswordValues) {
    setServerError(null)
    try {
      await authApi.forgotPassword(email)
      setSentTo(email)
    } catch (error) {
      setServerError(getErrorMessage(error, 'No se pudo enviar la solicitud'))
    }
  }

  if (sentTo) {
    // El mensaje es el mismo exista o no la cuenta (la API no revela qué correos están registrados).
    return (
      <Alert>
        <CircleCheck />
        <AlertTitle>Revisa tu correo</AlertTitle>
        <AlertDescription>
          <p>
            Si existe una cuenta con <strong>{sentTo}</strong>, te enviamos un enlace para restablecer tu contraseña.
            Vale por 30 minutos. Revisa también la carpeta de spam.
          </p>
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4" noValidate>
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Correo</FormLabel>
              <FormControl>
                <Input type="email" autoComplete="email" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {serverError && (
          <Alert variant="destructive">
            <CircleAlert />
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting && <LoaderCircle className="animate-spin" />}
          Enviar enlace
        </Button>
      </form>
    </Form>
  )
}
