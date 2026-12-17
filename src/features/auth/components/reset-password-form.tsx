import { zodResolver } from '@hookform/resolvers/zod'
import { CircleAlert, LoaderCircle } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { PasswordInput } from '@/components/password-input'
import { ApiError, getErrorMessage } from '@/core/http/api-error'
import { authApi } from '../api/auth.api'
import { resetPasswordSchema, type ResetPasswordValues } from '../model/auth.schemas'

interface ResetPasswordFormProps {
  token: string
  onSuccess: () => void
}

export function ResetPasswordForm({ token, onSuccess }: ResetPasswordFormProps) {
  const [serverError, setServerError] = useState<string | null>(null)
  const [linkExpired, setLinkExpired] = useState(false)
  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  })

  async function onSubmit({ password }: ResetPasswordValues) {
    setServerError(null)
    try {
      await authApi.resetPassword({ token, password })
      onSuccess()
    } catch (error) {
      setLinkExpired(error instanceof ApiError && error.status === 400 && !Array.isArray((error.body as { message?: unknown })?.message))
      setServerError(getErrorMessage(error, 'No se pudo cambiar la contraseña'))
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4" noValidate>
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Contraseña nueva</FormLabel>
              <FormControl>
                <PasswordInput autoComplete="new-password" {...field} />
              </FormControl>
              <FormDescription>Mínimo 10 caracteres.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="confirmPassword"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Repite la contraseña</FormLabel>
              <FormControl>
                <PasswordInput autoComplete="new-password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {serverError && (
          <Alert variant="destructive">
            <CircleAlert />
            <AlertDescription>
              <p>{serverError}</p>
              {linkExpired && (
                <Link to="/forgot-password" className="font-medium underline underline-offset-4">
                  Solicita un enlace nuevo
                </Link>
              )}
            </AlertDescription>
          </Alert>
        )}
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting && <LoaderCircle className="animate-spin" />}
          Cambiar contraseña
        </Button>
      </form>
    </Form>
  )
}
