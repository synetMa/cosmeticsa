'use client'

import { useEcommerce } from '@payloadcms/plugin-ecommerce/client/react'
import React, { useState } from 'react'

import { Button, type ButtonProps } from '@/components/ui/button'
import { t } from '@/i18n'
import { useAuth } from '@/providers/Auth'

export const LogoutButton: React.FC<Pick<ButtonProps, 'className' | 'size' | 'variant'>> = ({
  variant = 'outline',
  ...props
}) => {
  const { logout } = useAuth()
  const { onLogout } = useEcommerce()
  const [isPending, setIsPending] = useState(false)

  return (
    <Button
      {...props}
      disabled={isPending}
      onClick={async () => {
        setIsPending(true)
        await logout().catch(() => {})
        onLogout()
        // A full page load leaves nothing of the account in this browser tab.
        window.location.assign('/')
      }}
      type="button"
      variant={variant}
    >
      {t.account.logout}
    </Button>
  )
}
