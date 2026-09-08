import { cn } from '@/utilities/ui'
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import React from 'react'

import type { Author } from '@/payload-types'

import { Media } from '@/components/Media'
import { getDocumentPath } from '@/config/site'
import { getAuthorDisplayName } from '@/utilities/formatAuthors'

export type CardAuthorData = Pick<Author, 'slug' | 'name' | 'lastName' | 'profession' | 'avatar'>

type Props = {
  className?: string
  doc?: CardAuthorData
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export async function AuthorCard({ className, doc }: Props) {
  if (!doc) return null

  const t = await getTranslations('common')
  const { slug, profession, avatar } = doc
  const displayName = getAuthorDisplayName(doc)
  const href = getDocumentPath('authors', slug)
  const linkLabel = displayName || href

  return (
    <article className={cn('group/card h-full', className)}>
      <Link
        href={href}
        aria-label={linkLabel}
        className="flex h-full items-center gap-4 rounded-lg outline-none focus-visible:ring-4 focus-visible:ring-ring/50 focus-visible:outline-1"
      >
        <div className="relative size-40 shrink-0 overflow-hidden rounded-full bg-muted">
          {avatar && typeof avatar === 'object' ? (
            <Media
              resource={avatar}
              fill
              alt=""
              htmlElement={null}
              imgClassName="object-cover transition-transform duration-700 ease-out group-hover/card:scale-105"
              pictureClassName="absolute inset-0"
              size="80px"
            />
          ) : (
            <span className="flex size-full items-center justify-center text-lg font-medium text-muted-foreground">
              {getInitials(displayName)}
            </span>
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          {displayName && (
            <h2 className="text-xl font-medium tracking-tight transition-colors duration-200 group-hover/card:text-primary">
              {displayName}
            </h2>
          )}
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            {profession && <p>{profession}</p>}
            {profession && (
              <span className="size-1 shrink-0 rounded-full bg-primary/20" aria-hidden="true" />
            )}
          </div>
        </div>
      </Link>
    </article>
  )
}
