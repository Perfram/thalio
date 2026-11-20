const GTM_ID_PATTERN = /^GTM-[A-Z0-9]{4,16}$/
const GOOGLE_TAG_MANAGER_HOST = 'www.googletagmanager.com'

export function isValidGtmId(value: string): boolean {
  return GTM_ID_PATTERN.test(value.trim())
}

function getRegistrableSuffix(hostname: string): string {
  const parts = hostname.toLowerCase().split('.').filter(Boolean)
  if (parts.length <= 2) return hostname.toLowerCase()
  return parts.slice(-2).join('.')
}

/**
 * Validates an optional custom GTM script URL.
 * Only permits HTTPS URLs (with no embedded credentials) hosted on
 * `www.googletagmanager.com` or on the site's own domain / first-party subdomain
 * (e.g. `https://tag.yourdomain.com/gtm.js`).
 */
export function isAllowedGtmScriptUrl(value: string, serverUrl?: string): boolean {
  const trimmed = value.trim()
  if (!trimmed) return false

  let parsed: URL
  try {
    parsed = new URL(trimmed)
  } catch {
    return false
  }

  if (parsed.username || parsed.password) return false

  const host = parsed.hostname.toLowerCase()
  const isLocalhost = host === 'localhost' || host === '127.0.0.1'

  if (parsed.protocol !== 'https:' && !(isLocalhost && process.env.NODE_ENV !== 'production' && parsed.protocol === 'http:')) {
    return false
  }

  if (host === GOOGLE_TAG_MANAGER_HOST) return true

  if (!serverUrl) return false

  try {
    const siteHost = new URL(serverUrl).hostname.toLowerCase()
    if (host === siteHost) return true

    const siteBase = getRegistrableSuffix(siteHost)
    if (siteBase.includes('.') && (host === siteBase || host.endsWith(`.${siteBase}`))) {
      return true
    }
  } catch {
    return false
  }

  return false
}
