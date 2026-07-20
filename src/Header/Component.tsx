import { HeaderClient } from './Component.client'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { getCachedSiteSettings } from '@/SiteSettings/getCachedSiteSettings'
import React from 'react'
import { getLocale } from 'next-intl/server'
import type { LocaleCode } from '@/i18n/locales'

export async function Header() {
  const locale = (await getLocale()) as LocaleCode
  const headerData = await getCachedGlobal('header', 1, locale)()
  const siteSettings = await getCachedSiteSettings(locale).catch(() => null)

  return (
    <HeaderClient
      data={headerData}
      logo={siteSettings?.logo}
      logoDark={siteSettings?.logoDark}
      siteName={siteSettings?.siteName}
    />
  )
}
