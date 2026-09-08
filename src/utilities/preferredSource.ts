/**
 * Google Preferred Sources helpers.
 *
 * @see https://developers.google.com/search/docs/appearance/preferred-sources
 */

export const GOOGLE_PREFERRED_SOURCE_SCRIPT_SRC =
  'https://news.google.com/swg/js/v1/publisher.js'

export const GOOGLE_PREFERRED_SOURCE_SCRIPT_ID = 'google-preferred-source-sdk'

export type PreferredSourceApi = {
  init: (options: { theme?: 'light' | 'dark'; lang?: string }) => void
  addPreferredSource: (options?: { theme?: 'light' | 'dark'; language?: string }) => unknown
}

type PreferredSourceCallback = (api: PreferredSourceApi) => void

type PreferredSourceGlobal = {
  push: (callback: PreferredSourceCallback) => void
  ready?: () => Promise<unknown>
  api?: PreferredSourceApi
}

declare global {
  interface Window {
    PREFERRED_SOURCE?: PreferredSourceCallback[] | PreferredSourceGlobal
  }
}

let apiPromise: Promise<PreferredSourceApi> | null = null

/** Hostname Google's source-preferences tool expects, without www. */
export function getPreferredSourceHostname(siteUrl: string): string {
  try {
    return new URL(siteUrl).hostname.replace(/^www\./i, '')
  } catch {
    return siteUrl
      .trim()
      .replace(/^https?:\/\//i, '')
      .replace(/^www\./i, '')
      .split('/')[0]
      .split(':')[0]
  }
}

/** Deeplink fallback when the JS SDK cannot load. */
export function getPreferredSourceDeeplink(siteUrl: string): string {
  const hostname = getPreferredSourceHostname(siteUrl)
  return `https://www.google.com/preferences/source?q=${encodeURIComponent(hostname)}`
}

/**
 * Load Google's Preferred Sources SDK once, initialize it, and return the API.
 * Uses the official `PREFERRED_SOURCE` callback queue so this works whether
 * the script is still loading or already present.
 */
export function getPreferredSourceApi(
  options: { theme?: 'light' | 'dark'; lang?: string } = {},
): Promise<PreferredSourceApi> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Preferred Sources is only available in the browser'))
  }

  if (apiPromise) return apiPromise

  apiPromise = new Promise<PreferredSourceApi>((resolve, reject) => {
    const timeoutId = window.setTimeout(() => {
      apiPromise = null
      reject(new Error('Preferred Sources SDK timed out'))
    }, 6000)

    const onReady: PreferredSourceCallback = (api) => {
      window.clearTimeout(timeoutId)
      try {
        api.init({
          theme: options.theme ?? 'light',
          ...(options.lang ? { lang: options.lang } : {}),
        })
      } catch {
        // init is not idempotent in every SDK version.
      }
      resolve(api)
    }

    if (!window.PREFERRED_SOURCE) {
      window.PREFERRED_SOURCE = []
    }

    window.PREFERRED_SOURCE.push(onReady)

    if (document.getElementById(GOOGLE_PREFERRED_SOURCE_SCRIPT_ID)) return

    const script = document.createElement('script')
    script.id = GOOGLE_PREFERRED_SOURCE_SCRIPT_ID
    script.async = true
    script.src = GOOGLE_PREFERRED_SOURCE_SCRIPT_SRC
    script.setAttribute('preferred-sources-control', 'manual')
    script.onerror = () => {
      window.clearTimeout(timeoutId)
      apiPromise = null
      script.remove()
      reject(new Error('Failed to load Preferred Sources SDK'))
    }
    document.head.appendChild(script)
  })

  return apiPromise
}
