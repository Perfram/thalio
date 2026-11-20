import { getServerSideURL } from './getURL'

/**
 * Formats a media resource URL with an optional cache-busting tag (`updatedAt`).
 * Preserves both absolute CDN URLs (Supabase / R2 / S3) and relative local paths.
 */
export const getMediaUrl = (url: string | null | undefined, cacheTag?: string | null): string => {
  if (!url) return ''

  if (!cacheTag) return url

  const encodedTag = encodeURIComponent(cacheTag)
  const separator = url.includes('?') ? '&' : '?'

  return `${url}${separator}${encodedTag}`
}

/**
 * Converts a media URL into an absolute `http(s)` URL for OpenGraph tags and
 * Schema.org JSON-LD. Returns external CDN URLs (Supabase / R2 / S3) unchanged
 * instead of prepending the site origin twice.
 */
export const getAbsoluteMediaUrl = (
  url: string | null | undefined,
  serverUrl: string = getServerSideURL(),
): string | null => {
  if (!url) return null

  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }

  const origin = serverUrl.replace(/\/$/, '')
  return `${origin}${url.startsWith('/') ? url : `/${url}`}`
}
