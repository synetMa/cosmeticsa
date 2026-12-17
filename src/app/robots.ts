/* eslint-disable no-restricted-exports */
import { getServerSideURL } from '@/utilities/getURL'

export default function robots() {
  const url = getServerSideURL()

  return { host: url, rules: [{ userAgent: '*' }], sitemap: `${url}/sitemap.xml` }
}
