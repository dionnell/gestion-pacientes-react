import type { Control } from 'react-hook-form'
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import type { SessionFormValues } from '../model/session.schemas'
import type { SessionTemplate } from '../model/clinical.types'

const NONE = 'NONE'

/** Dibuja los campos propios de la profesión (kinesiología, psicología...) a partir de la plantilla del servidor. */
export function TemplateFields({
  template,
  control,
}: {
  template: SessionTemplate
  control: Control<SessionFormValues>
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {template.fields.map((field) => (
        <FormField
          key={field.key}
          control={control}
          name={`template.${field.key}`}
          render={({ field: input }) => (
            <FormItem className={cn(field.type === 'longtext' && 'sm:col-span-2')}>
              <FormLabel>{field.label}</FormLabel>
              <FormControl>
                {field.type === 'scale' ? (
                  <Input type="number" inputMode="numeric" min={field.min} max={field.max} step={1} {...input} />
                ) : field.type === 'longtext' ? (
                  <Textarea rows={3} {...input} />
                ) : field.type === 'select' ? (
                  <Select
                    value={input.value || NONE}
                    onValueChange={(value) => input.onChange(value === NONE ? '' : value)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NONE}>Sin dato</SelectItem>
                      {field.options?.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input {...input} />
                )}
              </FormControl>
              {field.hint && <FormDescription>{field.hint}</FormDescription>}
              <FormMessage />
            </FormItem>
          )}
        />
      ))}
    </div>
  )
}
