'use client'

import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import { toast } from 'sonner'

import type { SavedAddress } from '@/components/Checkout'

import { Field } from '@/components/forms/Field'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { t } from '@/i18n'
import { formatPhone } from '@/lib/phone'

import { deleteAddressAction, saveAddressAction } from './actions'
import { FormMessage } from './FormMessage'
import { textOf, useAccountForm } from './useAccountForm'

const AddressForm: React.FC<{ address: null | SavedAddress; onSaved: () => void }> = ({
  address,
  onSaved,
}) => {
  const { errorOf, isDone, isPending, message, onSubmit } = useAccountForm(
    (form) =>
      saveAddressAction(address?.id ?? null, {
        name: textOf(form, 'name'),
        address: textOf(form, 'address'),
        phone: textOf(form, 'phone'),
      }),
    { onSuccess: onSaved },
  )

  return (
    <form className="flex flex-col gap-6 px-4 pt-2 pb-8" noValidate onSubmit={onSubmit}>
      <Field
        autoComplete="tel"
        defaultValue={address ? formatPhone(address.phone) : ''}
        error={errorOf('phone')}
        label={t.account.phone}
        maxLength={25}
        name="phone"
        required
        type="tel"
      />
      <Field
        autoComplete="name"
        defaultValue={address?.name}
        error={errorOf('name')}
        label={t.account.name}
        maxLength={100}
        name="name"
        required
      />
      <Field
        autoComplete="street-address"
        defaultValue={address?.address}
        error={errorOf('address')}
        help={t.account.addressHelp}
        label={t.account.address}
        maxLength={300}
        multiline
        name="address"
        required
      />
      <FormMessage isDone={isDone} message={message} />
      <Button disabled={isPending} size="lg" type="submit">
        {t.account.save}
      </Button>
    </form>
  )
}

export const Addresses: React.FC<{ addresses: SavedAddress[] }> = ({ addresses }) => {
  const router = useRouter()
  const [edited, setEdited] = useState<'new' | null | SavedAddress>(null)
  const linkClass = 'min-h-11 cursor-pointer text-sm underline underline-offset-4'

  const remove = async (id: number) => {
    const { status } = await deleteAddressAction(id).catch(() => ({ status: 'error' }))
    if (status === 'ok') router.refresh()
    else toast.error(t.account.error)
  }

  return (
    <>
      {addresses.length ? (
        <ul className="mb-8 grid gap-4 md:grid-cols-2">
          {addresses.map((address) => (
            <li className="flex flex-col bg-surface p-6" key={address.id}>
              <p className="font-medium">{address.name}</p>
              <p className="mt-1">{formatPhone(address.phone)}</p>
              <p className="mt-1 whitespace-pre-line">{address.address}</p>
              <div className="mt-auto flex gap-6 pt-3">
                <button className={linkClass} onClick={() => setEdited(address)} type="button">
                  {t.account.editAddress}
                </button>
                <button className={linkClass} onClick={() => remove(address.id)} type="button">
                  {t.account.deleteAddress}
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mb-8 text-muted-foreground">{t.account.noAddress}</p>
      )}
      <Button onClick={() => setEdited('new')} size="lg" type="button">
        {t.account.addAddress}
      </Button>

      <Sheet onOpenChange={(isOpen) => !isOpen && setEdited(null)} open={edited !== null}>
        <SheetContent className="gap-0 overflow-y-auto sm:max-w-md">
          <SheetHeader>
            <SheetTitle>
              {edited === 'new' ? t.account.addAddress : t.account.editAddress}
            </SheetTitle>
            <SheetDescription className="sr-only">{t.account.addressHelp}</SheetDescription>
          </SheetHeader>
          <AddressForm
            address={edited === 'new' ? null : edited}
            onSaved={() => {
              setEdited(null)
              router.refresh()
            }}
          />
        </SheetContent>
      </Sheet>
    </>
  )
}
