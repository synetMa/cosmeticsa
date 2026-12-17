import type { CurrenciesConfig, Currency } from '@payloadcms/plugin-ecommerce/types'

/** Amounts are stored in centimes: 15000 is 150,00 DH. */
export const MAD: Currency = {
  code: 'MAD',
  decimals: 2,
  label: 'Dirham marocain',
  symbol: 'DH',
}

export const currenciesConfig: CurrenciesConfig = {
  defaultCurrency: MAD.code,
  supportedCurrencies: [MAD],
}
