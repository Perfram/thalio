'use client'

import { useEffect } from 'react'
import Script from 'next/script'
import { GoogleTagManager } from '@next/third-parties/google'

import { useCookieStore } from '@/store/useCookieStore'
import { getClientSideURL } from '@/utilities/getURL'
import { isAllowedGtmScriptUrl, isValidGtmId } from '@/utilities/gtm'

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

type GTMProps = {
  gtmId?: string
  gtmScriptUrl?: string
}

const GTM_CONSENT_DEFAULT_SCRIPT = `
window.dataLayer = window.dataLayer || [];
window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};
window.gtag('consent', 'default', {
  functionality_storage: 'granted',
  security_storage: 'granted',
  analytics_storage: 'denied',
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  personalization_storage: 'denied',
  wait_for_update: 500
});
`

export const GTM = ({ gtmId, gtmScriptUrl }: GTMProps) => {
  const { preferences, hasConsented } = useCookieStore()
  const {
    analytics,
    marketing,
    userData,
    adPersonalization,
    contentPersonalization,
  } = preferences

  useEffect(() => {
    if (typeof window === 'undefined' || hasConsented === null || !gtmId) return

    window.dataLayer = window.dataLayer || []
    if (typeof window.gtag !== 'function') {
      window.gtag = function gtag() {
        // Consent Mode v2 expects an Arguments object queued on dataLayer.
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer!.push(arguments)
      }
    }

    window.gtag('consent', 'update', {
      functionality_storage: 'granted',
      security_storage: 'granted',
      analytics_storage: analytics ? 'granted' : 'denied',
      ad_storage: marketing ? 'granted' : 'denied',
      ad_user_data: userData ? 'granted' : 'denied',
      ad_personalization: adPersonalization ? 'granted' : 'denied',
      personalization_storage: contentPersonalization ? 'granted' : 'denied',
    })
  }, [
    hasConsented,
    gtmId,
    analytics,
    marketing,
    userData,
    adPersonalization,
    contentPersonalization,
  ])

  const safeGtmId = gtmId && isValidGtmId(gtmId) ? gtmId.trim() : undefined
  if (!safeGtmId) return null

  const safeGtmScriptUrl =
    gtmScriptUrl && isAllowedGtmScriptUrl(gtmScriptUrl, getClientSideURL())
      ? gtmScriptUrl.trim()
      : undefined

  return (
    <>
      <Script
        id="_next-gtm-consent-default"
        dangerouslySetInnerHTML={{ __html: GTM_CONSENT_DEFAULT_SCRIPT }}
      />
      <GoogleTagManager
        gtmId={safeGtmId}
        {...(safeGtmScriptUrl ? { gtmScriptUrl: safeGtmScriptUrl } : {})}
      />
    </>
  )
}
