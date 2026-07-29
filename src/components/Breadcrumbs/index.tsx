import React from 'react'
import { getLocale } from 'next-intl/server'

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { JsonLd } from '@/components/JsonLd'
import { Link } from '@/i18n/navigation'
import { buildLocalizedPath } from '@/config/site'
import { isSupportedLocale, LOCALE_CODES, type LocaleCode } from '@/i18n/locales'
import { getServerSideURL } from '@/utilities/getURL'
import { cn } from '@/utilities/ui'

export type BreadcrumbEntry = {
  label: string
  /**
   * Locale-unprefixed path (e.g. `/case-studies`).
   * Omit on the current page crumb so it renders as plain text.
   * Prefer still passing `href` on the last crumb when you want a complete JSON-LD trail.
   */
  href?: string
}

type Props = {
  items: BreadcrumbEntry[]
  className?: string
  /** Emit schema.org BreadcrumbList JSON-LD. Defaults to true. */
  includeJsonLd?: boolean
}

/**
 * Reusable breadcrumbs for any page. Pass the trail explicitly so dynamic
 * labels (post title, case study title, etc.) stay accurate:
 *
 * ```tsx
 * <Breadcrumbs
 *   items={[
 *     { label: tCommon('home'), href: '/' },
 *     { label: t('title'), href: SITE_PATHS.caseStudies },
 *     { label: caseStudy.title, href: url },
 *   ]}
 * />
 * ```
 */
export async function Breadcrumbs({ items, className, includeJsonLd = true }: Props) {
  const visibleItems = items.filter((item) => item.label.trim().length > 0)

  if (visibleItems.length === 0) return null

  const rawLocale = await getLocale()
  const locale: LocaleCode = isSupportedLocale(rawLocale) ? rawLocale : LOCALE_CODES[0]
  const siteUrl = getServerSideURL()

  return (
    <>
      {includeJsonLd && (
        <JsonLd
          schema={{
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: visibleItems.map((item, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: item.label,
              ...(item.href
                ? { item: `${siteUrl}${buildLocalizedPath(locale, item.href)}` }
                : {}),
            })),
          }}
        />
      )}

      <Breadcrumb className={cn(className)}>
        <BreadcrumbList>
          {visibleItems.map((item, index) => {
            const isLast = index === visibleItems.length - 1

            return (
              <React.Fragment key={`${item.label}-${item.href ?? 'current'}-${index}`}>
                {index > 0 && <BreadcrumbSeparator />}
                <BreadcrumbItem>
                  {isLast || !item.href ? (
                    <BreadcrumbPage>{item.label}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink asChild>
                      <Link href={item.href}>{item.label}</Link>
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
              </React.Fragment>
            )
          })}
        </BreadcrumbList>
      </Breadcrumb>
    </>
  )
}
