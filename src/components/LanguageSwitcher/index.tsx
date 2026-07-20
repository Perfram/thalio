'use client'

import React from 'react'
import { useLocale, useTranslations } from 'next-intl'

import { cn } from '@/utilities/ui'
import { SUPPORTED_LOCALES, type LocaleCode } from '@/i18n/locales'
import { usePathname, useRouter } from '@/i18n/navigation'

/**
 * Minimal locale toggle: renders one button per supported locale, swapping to
 * the equivalent path in the target locale while preserving the current
 * pathname. Deliberately simple (no dropdown dependency) since there are only
 * two locales today — safe to upgrade to a dropdown once a third locale
 * (e.g. Catalan) is added and a flat list gets crowded.
 */
export const LanguageSwitcher: React.FC<{ className?: string }> = ({ className }) => {
  const activeLocale = useLocale() as LocaleCode
  const pathname = usePathname()
  const router = useRouter()
  const t = useTranslations('languageSwitcher')

  return (
    <div className={cn('flex items-center gap-1', className)} aria-label={t('label')}>
      {SUPPORTED_LOCALES.map(({ code }, index) => (
        <React.Fragment key={code}>
          {index > 0 && <span className="text-muted-foreground" aria-hidden="true">/</span>}
          <button
            type="button"
            lang={code}
            aria-current={code === activeLocale ? 'true' : undefined}
            disabled={code === activeLocale}
            onClick={() => router.replace(pathname, { locale: code })}
            className={cn(
              'text-sm font-medium uppercase transition-opacity hover:opacity-75 disabled:cursor-default disabled:opacity-100',
              code === activeLocale ? 'text-foreground' : 'text-muted-foreground',
            )}
          >
            {code}
          </button>
        </React.Fragment>
      ))}
    </div>
  )
}
