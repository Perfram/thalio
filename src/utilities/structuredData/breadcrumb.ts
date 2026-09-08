import { buildLocalizedPath } from '@/config/site'
import type { LocaleCode } from '@/i18n/locales'

import type { JsonLdNode } from './types'

export type BreadcrumbCrumb = {
  /** Visible label for the crumb. */
  name: string
  /**
   * Locale-unprefixed path (e.g. `/blog`, `/about`).
   * Absolute URL is built with `serverUrl` + localized path.
   */
  path: string
}

/**
 * Build a BreadcrumbList JSON-LD node.
 * Returns null for the homepage or when fewer than 2 crumbs would result
 * (single-item lists trip up some rich-result validators).
 */
export function generateBreadcrumbList(args: {
  items: BreadcrumbCrumb[]
  locale: LocaleCode
  serverUrl: string
}): JsonLdNode | null {
  const crumbs = args.items.filter((item) => item.name.trim().length > 0 && item.path)

  if (crumbs.length < 2) return null
  if (crumbs.length === 2 && crumbs[1]?.path === '/') return null

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: `${args.serverUrl}${buildLocalizedPath(args.locale, crumb.path)}`,
    })),
  }
}

/**
 * Build BreadcrumbList from UI breadcrumb entries (`label` + optional `href`).
 * Last crumb may omit `href`; we still emit `item` when href is present.
 * Returns null when fewer than 2 labeled crumbs remain.
 */
export function generateBreadcrumbListFromEntries(args: {
  items: { label: string; href?: string }[]
  locale: LocaleCode
  serverUrl: string
}): JsonLdNode | null {
  const visible = args.items.filter((item) => item.label.trim().length > 0)
  if (visible.length < 2) return null

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: visible.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      ...(item.href
        ? { item: `${args.serverUrl}${buildLocalizedPath(args.locale, item.href)}` }
        : {}),
    })),
  }
}
