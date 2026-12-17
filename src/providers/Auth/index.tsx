'use client'

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

import type { User } from '@/payload-types'

type AuthContext = {
  /** False when the email or password is wrong. */
  login: (email: string, password: string) => Promise<boolean>
  logout: () => Promise<void>
  /** Undefined until the browser knows whether someone is signed in. */
  user: null | undefined | User
}

const Context = createContext<AuthContext>({
  login: async () => false,
  logout: async () => {},
  user: undefined,
})

const send = (path: string, init: RequestInit = {}) =>
  fetch(`/api/users/${path}?depth=0`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<null | undefined | User>()

  useEffect(() => {
    send('me')
      .then(async (response) => (response.ok ? (await response.json()).user : null))
      .then((me) => setUser(me ?? null))
      .catch(() => setUser(null))
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const response = await send('login', {
      body: JSON.stringify({ email, password }),
      method: 'POST',
    })
    if (!response.ok) return false
    setUser((await response.json()).user)
    return true
  }, [])

  const logout = useCallback(async () => {
    await send('logout', { method: 'POST' })
    setUser(null)
  }, [])

  const value = useMemo(() => ({ login, logout, user }), [login, logout, user])
  return <Context.Provider value={value}>{children}</Context.Provider>
}

export const useAuth = () => useContext(Context)
