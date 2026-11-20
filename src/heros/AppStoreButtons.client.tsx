'use client'

import React from 'react'
import { useTranslations } from 'next-intl'

import { Button } from '@/components/ui/button'
import { APP_STORE_URL, PLAY_STORE_URL, type AppStoreUrls } from '@/config/appStores'
import { AppleStoreIcon, PlayStoreIcon } from '@/heros/HomeHero/StoreIcons'
import { useAppStoreTarget } from '@/utilities/useAppStoreTarget'

type AppStoreButtonsProps = {
  appStoreLabel?: string | null
  googlePlayLabel?: string | null
  storeUrls?: AppStoreUrls
  buttonClassName?: string
}

export const AppStoreButtons: React.FC<AppStoreButtonsProps> = ({
  appStoreLabel,
  googlePlayLabel,
  storeUrls,
  buttonClassName = 'rounded-full px-6',
}) => {
  const t = useTranslations('homeHero.divers')
  const storeTarget = useAppStoreTarget()

  const showAppStore = storeTarget === 'appStore' || storeTarget === 'both'
  const showGooglePlay = storeTarget === 'googlePlay' || storeTarget === 'both'

  const resolvedAppStoreUrl = storeUrls?.appStoreUrl || APP_STORE_URL
  const resolvedPlayStoreUrl = storeUrls?.playStoreUrl || PLAY_STORE_URL
  const resolvedAppStoreLabel = appStoreLabel?.trim() || t('appStore')
  const resolvedPlayStoreLabel = googlePlayLabel?.trim() || t('googlePlay')

  return (
    <>
      {showAppStore && (
        <Button asChild size="lg" className={buttonClassName}>
          <a
            href={resolvedAppStoreUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
            aria-label={resolvedAppStoreLabel}
          >
            {resolvedAppStoreLabel}
            <AppleStoreIcon />
          </a>
        </Button>
      )}
      {showGooglePlay && (
        <Button asChild size="lg" className={buttonClassName}>
          <a
            href={resolvedPlayStoreUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
            aria-label={resolvedPlayStoreLabel}
          >
            {resolvedPlayStoreLabel}
            <PlayStoreIcon />
          </a>
        </Button>
      )}
    </>
  )
}
