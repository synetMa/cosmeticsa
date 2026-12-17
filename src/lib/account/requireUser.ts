import { redirect } from 'next/navigation'

import { getSession } from '@/lib/session'

/** The signed-in customer. Others go to the sign-in page and come back afterwards. */
export const requireUser = async (path: string) => {
  const { payload, user } = await getSession()
  if (!user) redirect(`/login?redirect=${encodeURIComponent(path)}`)
  return { payload, user }
}
