'use client'

import React, { useEffect, useRef, useState } from 'react'
import { ChevronDown, Languages } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'

import { cn } from '@/utilities/ui'
import { SUPPORTED_LOCALES, type LocaleCode } from '@/i18n/locales'
import { usePathname } from '@/i18n/navigation'
import { buildLocalizedPath } from '@/config/site'
import {
  getLocaleAlternatesAction,
  type LocaleAlternates,
} from '@/utilities/getLocaleAlternatesAction'

export type { LocaleAlternates }

type LanguageSwitcherProps = {
  className?: string
  /** SSR-resolved alternates for `initialPath` — real links in the first HTML. */
  localeAlternates: LocaleAlternates
  /** Unprefixed path the SSR alternates were resolved for. */
  initialPath: string
}

/**
 * Locale dropdown with an SSR seed (filtered to real translations) and a client
 * refetch when `pathname` changes so soft navigations don't keep stale links.
 */
export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  className,
  localeAlternates: initialAlternates,
  initialPath,
}) => {
  const activeLocale = useLocale() as LocaleCode
  const pathname = usePathname()
  const t = useTranslations('languageSwitcher')
  const detailsRef = useRef<HTMLDetailsElement>(null)

  const [alternates, setAlternates] = useState(initialAlternates)
  const [resolvedPath, setResolvedPath] = useState(initialPath)

  useEffect(() => {
    if (pathname === resolvedPath) return

    let cancelled = false

    void getLocaleAlternatesAction(pathname).then((result) => {
      if (cancelled) return
      setAlternates(result)
      setResolvedPath(pathname)
    })

    return () => {
      cancelled = true
    }
  }, [pathname, resolvedPath])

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

  const ready = resolvedPath === pathname

  const entries = !ready
    ? []
    : alternates === 'all'
      ? SUPPORTED_LOCALES.map(({ code }) => ({
          code,
          href: buildLocalizedPath(code, pathname),
        }))
      : SUPPORTED_LOCALES.filter(({ code }) => Boolean(alternates[code])).map(({ code }) => ({
          code,
          href: buildLocalizedPath(code, alternates[code]!),
        }))

  if (entries.length <= 1) {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 text-sm font-medium uppercase text-muted-foreground',
          className,
        )}
        aria-label={t('label')}
      >
        <Languages className="size-4" aria-hidden="true" />
        <span aria-hidden="true">{activeLocale}</span>
      </span>
    )
  }

  return (
    <details ref={detailsRef} className={cn('relative', className)}>
      <summary
        aria-label={t('label')}
        className={cn(
          'flex cursor-pointer list-none items-center gap-1.5 text-sm font-medium uppercase text-muted-foreground transition-opacity hover:opacity-75',
          '[&::-webkit-details-marker]:hidden',
        )}
      >
        <Languages className="size-4" aria-hidden="true" />
        <span aria-hidden="true">{activeLocale}</span>
        <ChevronDown className="size-3.5" aria-hidden="true" />
      </summary>

      <ul
        role="list"
        className="absolute right-0 z-50 mt-2 min-w-36 rounded-2xl border border-primary-100/60 bg-background/95 p-1.5 shadow-xl shadow-primary-500/10 backdrop-blur-md"
      >
        {entries.map(({ code, href }) => {
          const isActive = code === activeLocale

          return (
            <li key={code}>
              <a
                href={href}
                lang={code}
                hrefLang={code}
                aria-current={isActive ? 'true' : undefined}
                onClick={() => detailsRef.current?.removeAttribute('open')}
                className={cn(
                  'block rounded-xl px-3 py-2 text-sm transition-colors hover:bg-accent-100',
                  isActive ? 'font-medium text-foreground' : 'text-muted-foreground',
                )}
              >
                {t(code)}
              </a>
            </li>
          )
        })}
      </ul>
    </details>
  )
}
