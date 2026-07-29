import { headers } from 'next/headers'
import React from 'react'
import { getLocale } from 'next-intl/server'

import { HeaderClient } from './Component.client'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { getCachedSiteSettings } from '@/SiteSettings/getCachedSiteSettings'
import type { LocaleCode } from '@/i18n/locales'
import { stripLocalePrefix } from '@/utilities/href'
import { resolveLocaleAlternatesForPath } from '@/utilities/getLocalizedDocumentPaths'

export async function Header() {
  const locale = (await getLocale()) as LocaleCode
  const headerData = await getCachedGlobal('header', 1, locale)()
  const siteSettings = await getCachedSiteSettings(locale).catch(() => null)

  const rawPathname = (await headers()).get('x-pathname') || '/'
  const initialPath = stripLocalePrefix(rawPathname)
  const localeAlternates = await resolveLocaleAlternatesForPath(initialPath)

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
        siteName={siteSettings?.siteName}
        localeAlternates={localeAlternates}
        initialPath={initialPath}
      />
    </>
  )
}
