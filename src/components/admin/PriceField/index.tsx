'use client'

import type { NumberFieldClientComponent } from 'payload'

import { TextInput, useField } from '@payloadcms/ui'
import React, { useState } from 'react'

import { parsePrice, priceToText } from '@/lib/price'

/** Price box in dirhams. Accepts a comma or a point; the value is stored in centimes. */
export const PriceField: NumberFieldClientComponent = ({ field, path, readOnly }) => {
  const { disabled, setValue, showError, value } = useField<null | number>({ path })
  const [typed, setTyped] = useState('')

  // Keep the text as typed while it matches the value; otherwise the value changed elsewhere.
  const text = parsePrice(typed) === (value ?? null) ? typed : priceToText(value)

  return (
    <TextInput
      AfterInput={<span style={{ opacity: 0.6 }}>DH</span>}
      description={field.admin?.description}
      label={field.label}
      onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
        setTyped(event.target.value)
        setValue(parsePrice(event.target.value))
      }}
      path={path}
      placeholder="0,00"
      readOnly={Boolean(readOnly || disabled)}
      required={field.required}
      showError={showError}
      value={text}
    />
  )
}
