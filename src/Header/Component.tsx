import React from 'react'
import { getLocale } from 'next-intl/server'

import { HeaderClient } from './Component.client'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { getCachedRouteAlternates } from '@/utilities/getLocalizedDocumentPaths'
import { getCachedSiteSettings } from '@/SiteSettings/getCachedSiteSettings'
import type { LocaleCode } from '@/i18n/locales'

export async function Header() {
  const locale = (await getLocale()) as LocaleCode
  const [headerData, siteSettings, routeAlternates] = await Promise.all([
    getCachedGlobal('header', 1, locale)(),
    getCachedSiteSettings(locale).catch(() => null),
    getCachedRouteAlternates().catch(() => ({})),
  ])

  const showAnnouncement = Boolean(
    headerData?.announcement?.enabled && headerData?.announcement?.message,
  )

  return (
    <>
      {/* SSR fallback so layout offsets don't jump before ResizeObserver runs */}
      {showAnnouncement && (
        <style>{`:root { --announcement-h: 2.75rem; }`}</style>
      )}
      <HeaderClient
        data={headerData}
        logo={siteSettings?.logo}
        logoDark={siteSettings?.logoDark}
        routeAlternates={routeAlternates}
        siteName={siteSettings?.siteName}
      />
    </>
  )
}
