import type { LocalizationConfig } from 'payload'

/**
 * French only for now. To add Arabic: add `{ code: 'ar', label: 'العربية', rtl: true }`,
 * then run `pnpm payload migrate:create`.
 */
export const localization: LocalizationConfig = {
  defaultLocale: 'fr',
  fallback: true,
  locales: [{ code: 'fr', label: 'Français' }],
}
