'use client'

import { useEffect } from 'react'

import { useCookieStore } from '@/store/useCookieStore'

import { GoogleTagManager } from '@next/third-parties/google'

type GTMProps = {
  gtmId?: string
  gtmScriptUrl?: string
}

export const GTM = ({ gtmId, gtmScriptUrl }: GTMProps) => {
  const { preferences, hasConsented, acceptCookies } = useCookieStore()

  useEffect(() => {
    if (typeof window === 'undefined' || hasConsented === null || !gtmId) return

    function updateConsent() {
      if (typeof window.gtag === 'function') {
        window.gtag('consent', 'update', {
          functionality_storage: 'granted',
          security_storage: 'granted',
          analytics_storage: preferences.analytics ? 'granted' : 'denied',
          ad_storage: preferences.marketing ? 'granted' : 'denied',
          ad_user_data: preferences.userData ? 'granted' : 'denied',
          ad_personalization: preferences.adPersonalization ? 'granted' : 'denied',
          personalization_storage: preferences.contentPersonalization ? 'granted' : 'denied',
        })
      }
    }

    updateConsent()

    if (!window.gtag) {
      const scriptCheck = setInterval(() => {
        if (window.gtag) {
          updateConsent()
          clearInterval(scriptCheck)
        }
      }, 50)
      return () => clearInterval(scriptCheck)
    }
  }, [hasConsented, acceptCookies, gtmId])

  if (!gtmId) return null

  return (
    <GoogleTagManager
      gtmId={gtmId}
      {...(gtmScriptUrl ? { gtmScriptUrl } : {})}
    />
  )
}
