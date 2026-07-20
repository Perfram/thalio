'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Preferences } from '../preferences'
import { cn } from '@/utilities/ui'

export function CookieButton({ className }: { className?: string }) {
  const [showPreferences, setShowPreferences] = useState(false)
  const t = useTranslations('cookies')

  return (
    <>
      <button
        type="button"
        onClick={() => setShowPreferences(true)}
        className={cn('cursor-pointer', className)}
      >
        {t('settingsButton')}
      </button>
      <Preferences open={showPreferences} onOpenChange={setShowPreferences} />
    </>
  )
}
