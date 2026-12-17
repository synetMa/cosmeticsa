/** URL-safe slug that keeps the base letter of accented characters: "Crème légère" → "creme-legere". */
export const slugify = (value: string): string =>
  value
    .replace(/œ/gi, 'oe')
    .replace(/æ/gi, 'ae')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
