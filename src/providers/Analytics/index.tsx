'use client'

import React from 'react'

import { GTM } from '@/analytics/tag/google'
import { CookieConsent } from '@/components/Cookies'
import type { AnalyticsConfig } from '@/providers'

export const AnalyticsProvider = ({
  children,
  config,
}: {
  children: React.ReactNode
  config?: AnalyticsConfig
}) => {
  return (
    <>
      {children}
      <GTM gtmId={config?.gtmId} gtmScriptUrl={config?.gtmScriptUrl} />
      <CookieConsent />
    </>
  )
}
