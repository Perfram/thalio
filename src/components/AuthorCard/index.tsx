import { cn } from '@/utilities/ui'
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import React from 'react'

import type { Author } from '@/payload-types'

import { Media } from '@/components/Media'
import { getDocumentPath } from '@/config/site'
import { getAuthorDisplayName } from '@/utilities/formatAuthors'

export type CardAuthorData = Pick<
  Author,
  'slug' | 'name' | 'lastName' | 'profession' | 'description' | 'avatar'
>

type Props = {
  className?: string
  doc?: CardAuthorData
}

export async function AuthorCard({ className, doc }: Props) {
  if (!doc) return null

  const t = await getTranslations('common')
  const { slug, profession, description, avatar } = doc
  const displayName = getAuthorDisplayName(doc)
  const href = getDocumentPath('authors', slug)
  const linkLabel = displayName || href

  return (
    <article className={cn('group/card h-full', className)}>
      <Link
        href={href}
        aria-label={linkLabel}
        className="flex h-full flex-col overflow-hidden rounded-lg outline-none focus-visible:ring-4 focus-visible:ring-ring/50 focus-visible:outline-1"
      >
        <div className="relative aspect-square w-full overflow-hidden bg-muted">
          {avatar && typeof avatar === 'object' ? (
            <Media
              resource={avatar}
              fill
              alt=""
              htmlElement={null}
              imgClassName="object-cover transition-transform duration-700 ease-out group-hover/card:scale-105"
              pictureClassName="absolute inset-0"
              size="33vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              {t('noPhoto')}
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-1 p-4">
          {displayName && (
            <h2 className="text-xl font-semibold transition-colors duration-200 group-hover/card:text-primary">
              {displayName}
            </h2>
          )}
          {profession && (
            <p className="text-sm text-muted-foreground" aria-hidden="true">
              {profession}
            </p>
          )}
          {description && (
            <p className="mt-1 line-clamp-3 text-sm" aria-hidden="true">
              {description.replace(/\s/g, ' ')}
            </p>
          )}
        </div>
      </Link>
    </article>
  )
}
