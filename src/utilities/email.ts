import { nodemailerAdapter } from '@payloadcms/email-nodemailer'

/** Emails are only sent when a mail server is set in `.env`. */
export const canSendEmail = () => Boolean(process.env.SMTP_HOST)

export const getEmailAdapter = () =>
  canSendEmail()
    ? nodemailerAdapter({
        defaultFromAddress: process.env.EMAIL_FROM || process.env.SMTP_USER || '',
        defaultFromName: process.env.SITE_NAME || 'Cosmeticsa',
        skipVerify: true,
        transportOptions: {
          auth: { pass: process.env.SMTP_PASS, user: process.env.SMTP_USER },
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          secure: process.env.SMTP_PORT === '465',
        },
      })
    : undefined

export const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`)
