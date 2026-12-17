import { t } from '@/i18n'
import { getServerSideURL } from '@/utilities/getURL'

export const passwordEmail = (token: string): string => {
  const url = `${getServerSideURL()}/reset-password?token=${encodeURIComponent(token)}`
  const { button, ignore, text } = t.emails.password

  return `<p>${text}</p><p><a href="${url}">${button}</a></p><p>${ignore}</p>`
}
