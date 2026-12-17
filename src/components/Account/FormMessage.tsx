import React from 'react'

import { cn } from '@/utilities/cn'

export const FormMessage: React.FC<{ isDone: boolean; message: null | string }> = ({
  isDone,
  message,
}) => (
  <div role={isDone ? 'status' : 'alert'}>
    {message ? (
      <p className={cn('text-sm font-medium', isDone ? 'text-primary' : 'text-destructive')}>
        {message}
      </p>
    ) : null}
  </div>
)
