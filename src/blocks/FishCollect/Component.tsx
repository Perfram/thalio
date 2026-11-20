import React from 'react'
import { getLocale } from 'next-intl/server'

import type { FishCollectBlock as FishCollectBlockProps } from '@/payload-types'
import type { LocaleCode } from '@/i18n/locales'
import { resolveAppStoreUrls } from '@/config/appStores'
import { getCachedSiteSettings } from '@/SiteSettings/getCachedSiteSettings'

import { FishCollectBlockClient } from './Component.client'

type Props = FishCollectBlockProps & {
  className?: string
  disableInnerContainer?: boolean
}

export const FishCollectBlock: React.FC<Props> = async (props) => {
  const locale = (await getLocale()) as LocaleCode
  const settings = await getCachedSiteSettings(locale).catch(() => null)

  return <FishCollectBlockClient {...props} storeUrls={resolveAppStoreUrls(settings)} />
}
