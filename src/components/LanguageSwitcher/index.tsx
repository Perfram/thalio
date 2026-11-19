'use client'

import React, { useEffect, useRef, useState } from 'react'
import { ChevronDown, Languages } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'

import { cn } from '@/utilities/ui'
import { SUPPORTED_LOCALES, isSupportedLocale, type LocaleCode } from '@/i18n/locales'
import { usePathname } from '@/i18n/navigation'
import { buildLocalizedPath } from '@/config/site'
import { stripLocalePrefix } from '@/utilities/href'
import {
  getLocaleAlternatesAction,
  type LocaleAlternates,
} from '@/utilities/getLocaleAlternatesAction'

export type { LocaleAlternates }

type LanguageSwitcherProps = {
  className?: string
}

/**
 * Listing, utility, and author routes always exist in every supported locale
 * at the same unprefixed path — resolved synchronously during SSR without
 * calling `headers()` or hitting the database.
 */
function isStaticAllLocalePath(unprefixedPath: string): boolean {
  if (
    unprefixedPath === '/' ||
    unprefixedPath === '/blog' ||
    unprefixedPath === '/authors' ||
    unprefixedPath === '/case-studies' ||
    unprefixedPath === '/legal' ||
    unprefixedPath === '/search' ||
    unprefixedPath.startsWith('/blog/page/') ||
    unprefixedPath.startsWith('/case-studies/page/')
  ) {
    return true
  }

  if (unprefixedPath.startsWith('/authors/')) {
    const slug = unprefixedPath.slice('/authors/'.length)
    if (slug && !slug.includes('/')) return true
  }

  return false
}

/**
 * Read hreflang alternates emitted by `generateMetadata` in `<head>` on first
 * load so localized CMS pages avoid an extra Server Action round-trip.
 */
function readHeadAlternates(): Partial<Record<LocaleCode, string>> | null {
  if (typeof document === 'undefined') return null

  const links = document.querySelectorAll<HTMLLinkElement>('link[rel="alternate"][hreflang]')
  const map: Partial<Record<LocaleCode, string>> = {}
  let count = 0

  links.forEach((link) => {
    const code = link.getAttribute('hreflang')
    if (!code || !isSupportedLocale(code) || !link.href) return

    try {
      const url = new URL(link.href, window.location.origin)
      map[code] = `${stripLocalePrefix(url.pathname)}${url.search}`
      count += 1
    } catch {
      // Ignore malformed href attributes
    }
  })

  return count >= 2 ? map : null
}

/**
 * Locale dropdown that keeps `[locale]/layout.tsx` 100% static/ISR-compatible:
 * - Static/listing routes resolve synchronously in SSR HTML.
 * - Localized CMS documents read `<link rel="alternate" hreflang>` on mount
 *   and fall back to `getLocaleAlternatesAction` on client navigations.
 */
export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ className }) => {
  const activeLocale = useLocale() as LocaleCode
  const pathname = usePathname()
  const t = useTranslations('languageSwitcher')
  const detailsRef = useRef<HTMLDetailsElement>(null)
  const hydratedPathRef = useRef<string | null>(null)

  const staticAllLocales = isStaticAllLocalePath(pathname)

  const [resolved, setResolved] = useState<{
    path: string | null
    alternates: LocaleAlternates
  }>(() =>
    staticAllLocales ? { path: pathname, alternates: 'all' } : { path: null, alternates: {} },
  )

  useEffect(() => {
    const isInitialLoad = hydratedPathRef.current === null
    hydratedPathRef.current = pathname

    if (staticAllLocales || resolved.path === pathname) return

    let cancelled = false

    const resolve = async (): Promise<LocaleAlternates> => {
      if (isInitialLoad) {
        const headAlternates = readHeadAlternates()
        if (headAlternates) return headAlternates
      }
      return getLocaleAlternatesAction(pathname)
    }

    void resolve().then((result) => {
      if (cancelled) return
      setResolved({ path: pathname, alternates: result })
    })

    return () => {
      cancelled = true
    }
  }, [pathname, resolved.path, staticAllLocales])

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

  const ready = staticAllLocales || resolved.path === pathname
  const alternates: LocaleAlternates = staticAllLocales ? 'all' : resolved.alternates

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
