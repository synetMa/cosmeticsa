import React, { useId } from 'react'

import { cn } from '@/utilities/cn'

type Props = {
  error?: null | string
  help?: string
  label: string
  multiline?: boolean
} & Omit<React.ComponentProps<'input'>, 'children'>

/** Label, pill-shaped field, help and error message. */
export const Field: React.FC<Props> = ({ className, error, help, label, multiline, ...props }) => {
  const id = useId()
  const shared = {
    'aria-describedby': error || help ? `${id}-text` : undefined,
    'aria-invalid': error ? true : undefined,
    id,
  }
  const fieldClass =
    'w-full border border-input bg-background px-5 text-base aria-invalid:border-destructive'

  return (
    <div className={className}>
      <label className="mb-2 block text-sm font-medium" htmlFor={id}>
        {label}
      </label>
      {multiline ? (
        <textarea
          {...(props as React.ComponentProps<'textarea'>)}
          {...shared}
          className={cn(fieldClass, 'block min-h-24 rounded-3xl py-3')}
        />
      ) : (
        <input {...props} {...shared} className={cn(fieldClass, 'h-12 rounded-full')} />
      )}
      {error || help ? (
        <p
          className={cn(
            'mt-2 text-sm',
            error ? 'font-medium text-destructive' : 'text-muted-foreground',
          )}
          id={`${id}-text`}
        >
          {error || help}
        </p>
      ) : null}
    </div>
  )
}
