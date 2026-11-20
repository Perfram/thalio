import type { SiteSetting } from '@/payload-types'

/**
 * Fallback Thalio app store links when Site Settings -> Apps is empty.
 */
export const APP_STORE_URL =
  process.env.NEXT_PUBLIC_APP_STORE_URL ||
  'https://apps.apple.com/us/app/thalio/id6751552538'

export const PLAY_STORE_URL =
  process.env.NEXT_PUBLIC_PLAY_STORE_URL ||
  'https://play.google.com/store/apps/details?id=com.theoceandex.oceandex'

export type AppStoreUrls = {
  appStoreUrl: string
  playStoreUrl: string
}

export function resolveAppStoreUrls(
  settings?: Pick<SiteSetting, 'appStoreUrl' | 'playStoreUrl'> | null,
): AppStoreUrls {
  return {
    appStoreUrl: settings?.appStoreUrl?.trim() || APP_STORE_URL,
    playStoreUrl: settings?.playStoreUrl?.trim() || PLAY_STORE_URL,
  }
}
