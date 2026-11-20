import React from 'react'
import { getLocale } from 'next-intl/server'

import type { Page } from '@/payload-types'
import type { LocaleCode } from '@/i18n/locales'
import { resolveAppStoreUrls } from '@/config/appStores'
import { getCachedSiteSettings } from '@/SiteSettings/getCachedSiteSettings'

import { HomeHeroClient } from './Component.client'

export const HomeHero: React.FC<Partial<Page['hero']>> = async (hero) => {
  const locale = (await getLocale()) as LocaleCode
  const settings = await getCachedSiteSettings(locale).catch(() => null)

  return (
    <HomeHeroClient
      hero={hero}
      partners={settings?.partners}
      storeUrls={resolveAppStoreUrls(settings)}
    />
  )
}
