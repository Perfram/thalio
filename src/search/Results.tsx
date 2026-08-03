import React from 'react'
import { getTranslations } from 'next-intl/server'

import { Link } from '@/i18n/navigation'
import { getDocumentPath } from '@/config/site'
import { cn } from '@/utilities/ui'
import type { Search } from '@/payload-types'

export type SearchResultData = Pick<Search, 'title' | 'slug' | 'doc'>

type Props = {
  results: SearchResultData[]
  className?: string
}

const COLLECTION_LABEL_KEYS = {
  pages: 'collectionPages',
  posts: 'collectionPosts',
  'case-studies': 'collectionCaseStudies',
  legal: 'collectionLegal',
} as const

export async function SearchResults({ results, className }: Props) {
  const t = await getTranslations('search')

  return (
    <ul className={cn('divide-y divide-border border-y border-border', className)}>
      {results.map((result, index) => {
        if (!result || typeof result !== 'object') return null

        const { title, slug, doc } = result
        const relationTo = doc?.relationTo
        if (!slug || !relationTo) return null

        const href = getDocumentPath(relationTo, slug)
        const labelKey = COLLECTION_LABEL_KEYS[relationTo]
        const collectionLabel = labelKey ? t(labelKey) : relationTo

        return (
          <li key={`${relationTo}-${slug}-${index}`}>
            <Link
              href={href}
              className="group flex items-baseline justify-between gap-6 py-4 outline-none transition-colors hover:text-primary focus-visible:text-primary"
            >
              <span className="text-lg font-medium tracking-tight">{title || slug}</span>
              <span className="shrink-0 text-sm text-muted-foreground group-hover:text-primary/70">
                {collectionLabel}
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
