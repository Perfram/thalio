'use client'

import React, { useEffect, useRef } from 'react'
import { ChevronDown } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'

import { cn } from '@/utilities/ui'
import { SUPPORTED_LOCALES, type LocaleCode } from '@/i18n/locales'
import { Link, usePathname } from '@/i18n/navigation'

/**
 * Locale dropdown that preserves the current pathname while switching
 * language. Uses real `<a>` links (via next-intl's `Link`) so every locale
 * alternative is crawlable and carries the correct `hreflang`. Built on
 * native `<details>` so the option list stays in the document for crawlers
 * without needing a portal/`forceMount` workaround.
 */
export const LanguageSwitcher: React.FC<{ className?: string }> = ({ className }) => {
  const activeLocale = useLocale() as LocaleCode
  const pathname = usePathname()
  const t = useTranslations('languageSwitcher')
  const detailsRef = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    const close = () => detailsRef.current?.removeAttribute('open')

    const onPointerDown = (event: PointerEvent) => {
      if (!detailsRef.current?.contains(event.target as Node)) close()
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  return (
    <details ref={detailsRef} className={cn('relative', className)}>
      <summary
        aria-label={t('label')}
        className={cn(
          'flex cursor-pointer list-none items-center gap-1 text-sm font-medium uppercase text-muted-foreground transition-opacity hover:opacity-75',
          '[&::-webkit-details-marker]:hidden',
        )}
      >
        <span aria-hidden="true">{activeLocale}</span>
        <ChevronDown className="size-3.5 opacity-70" aria-hidden="true" />
      </summary>

      <ul
        role="list"
        className="absolute right-0 z-50 mt-2 min-w-36 rounded-2xl border border-primary-100/60 bg-background/95 p-1.5 shadow-xl shadow-primary-500/10 backdrop-blur-md"
      >
        {SUPPORTED_LOCALES.map(({ code }) => {
          const isActive = code === activeLocale

          return (
            <li key={code}>
              <Link
                href={pathname}
                locale={code}
                lang={code}
                aria-current={isActive ? 'true' : undefined}
                onClick={() => detailsRef.current?.removeAttribute('open')}
                className={cn(
                  'block rounded-xl px-3 py-2 text-sm transition-colors hover:bg-accent-100',
                  isActive ? 'font-medium text-foreground' : 'text-muted-foreground',
                )}
              >
                {t(code)}
              </Link>
            </li>
          )
        })}
      </ul>
    </details>
  )
}
