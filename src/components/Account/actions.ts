'use server'

import { ValidationError } from 'payload'

import { checkCustomerDetails, type CustomerField } from '@/lib/orders/customerDetails'
import { getSession } from '@/lib/session'
import { canSendEmail } from '@/utilities/email'

const MIN_PASSWORD = 8
const MAX_PASSWORD = 200

type Invalid = 'password' | CustomerField
export type AccountResult =
  | { invalid: Invalid[]; status: 'invalid' }
  | { status: 'error' | 'exists' | 'login' | 'notOpen' | 'ok' | 'wrong' }

const isPassword = (value: unknown): value is string =>
  typeof value === 'string' && value.length >= MIN_PASSWORD && value.length <= MAX_PASSWORD

/** Name and a required email. */
const checkIdentity = (input: { email: unknown; name: unknown }) => {
  const { details, invalid } = checkCustomerDetails(input)
  const fields = invalid.filter((field) => field === 'name' || field === 'email')
  if (!details.email && !fields.includes('email')) fields.push('email')
  return { details, invalid: fields as Invalid[] }
}

const isEmailTaken = (error: unknown) =>
  error instanceof ValidationError && error.data.errors.some(({ path }) => path === 'email')

export const createAccountAction = async (input: {
  email: string
  name: string
  password: string
}): Promise<AccountResult> => {
  const { details, invalid } = checkIdentity(input)
  if (!isPassword(input.password)) invalid.push('password')
  if (invalid.length) return { invalid, status: 'invalid' }

  const { payload } = await getSession()
  // The very first account becomes admin: the owner makes it in /admin, never a visitor here.
  if (!(await payload.count({ collection: 'users' })).totalDocs) return { status: 'notOpen' }
  try {
    await payload.create({
      collection: 'users',
      data: {
        name: details.name,
        email: details.email,
        password: input.password,
        roles: ['customer'],
      },
    })
    return { status: 'ok' }
  } catch (error) {
    if (isEmailTaken(error)) return { status: 'exists' }
    payload.logger.error({ err: error, msg: 'Account not created' })
    return { status: 'error' }
  }
}

export const saveProfileAction = async (input: {
  email: string
  name: string
}): Promise<AccountResult> => {
  const { payload, user } = await getSession()
  if (!user) return { status: 'login' }
  const { details, invalid } = checkIdentity(input)
  if (invalid.length) return { invalid, status: 'invalid' }

  try {
    await payload.update({
      id: user.id,
      collection: 'users',
      data: { name: details.name, email: details.email },
      overrideAccess: false,
      user,
    })
    return { status: 'ok' }
  } catch (error) {
    if (isEmailTaken(error)) return { status: 'exists' }
    payload.logger.error({ err: error, msg: 'Profile not saved' })
    return { status: 'error' }
  }
}

export const changePasswordAction = async (input: {
  current: string
  password: string
}): Promise<AccountResult> => {
  const { payload, user } = await getSession()
  if (!user) return { status: 'login' }
  if (!isPassword(input.password)) return { invalid: ['password'], status: 'invalid' }

  try {
    await payload.login({
      collection: 'users',
      data: { email: user.email, password: String(input.current) },
    })
  } catch {
    return { status: 'wrong' }
  }
  try {
    await payload.update({
      id: user.id,
      collection: 'users',
      data: { password: input.password },
      overrideAccess: false,
      user,
    })
    return { status: 'ok' }
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Password not changed' })
    return { status: 'error' }
  }
}

/** Always answers the same, so nobody can find out which emails have an account. */
export const forgotPasswordAction = async (email: string): Promise<AccountResult> => {
  const { details, invalid } = checkIdentity({ email, name: 'nom' })
  if (invalid.length) return { invalid, status: 'invalid' }
  if (!canSendEmail()) return { status: 'error' }

  const { payload } = await getSession()
  try {
    await payload.forgotPassword({ collection: 'users', data: { email: details.email } })
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Password email not sent' })
  }
  return { status: 'ok' }
}

export const resetPasswordAction = async (
  token: string,
  password: string,
): Promise<AccountResult> => {
  if (!isPassword(password)) return { invalid: ['password'], status: 'invalid' }
  if (typeof token !== 'string' || !token) return { status: 'wrong' }

  const { payload } = await getSession()
  try {
    await payload.resetPassword({
      collection: 'users',
      data: { password, token },
      overrideAccess: true,
    })
    return { status: 'ok' }
  } catch {
    return { status: 'wrong' }
  }
}

export const saveAddressAction = async (
  id: null | number,
  input: { address: string; name: string; phone: string },
): Promise<AccountResult> => {
  const { payload, user } = await getSession()
  if (!user) return { status: 'login' }
  const { details, invalid } = checkCustomerDetails({ ...input, email: '' })
  if (invalid.length) return { invalid, status: 'invalid' }

  const data = { name: details.name, addressLine1: details.address, phone: details.phone }
  const access = { collection: 'addresses', overrideAccess: false, user } as const
  try {
    if (id) await payload.update({ ...access, id: Number(id), data })
    else await payload.create({ ...access, data: { ...data, customer: user.id } })
    return { status: 'ok' }
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Address not saved' })
    return { status: 'error' }
  }
}

export const deleteAddressAction = async (id: number): Promise<AccountResult> => {
  const { payload, user } = await getSession()
  if (!user) return { status: 'login' }
  try {
    await payload.delete({ id: Number(id), collection: 'addresses', overrideAccess: false, user })
    return { status: 'ok' }
  } catch {
    return { status: 'error' }
  }
}
