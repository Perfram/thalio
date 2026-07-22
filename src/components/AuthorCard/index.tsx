'use client'

import { cn } from '@/utilities/ui'
import useClickableCard from '@/utilities/useClickableCard'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import React from 'react'

import type { Author } from '@/payload-types'

import { Media } from '@/components/Media'
import { getAuthorDisplayName } from '@/utilities/formatAuthors'

export type CardAuthorData = Pick<
  Author,
  'slug' | 'name' | 'lastName' | 'profession' | 'description' | 'avatar'
>

export const AuthorCard: React.FC<{
  className?: string
  doc?: CardAuthorData
}> = (props) => {
  const { card, link } = useClickableCard({})
  const { className, doc } = props
  const t = useTranslations('common')

  const { slug, profession, description, avatar } = doc || {}
  const displayName = doc ? getAuthorDisplayName(doc) : ''
  const href = `/authors/${slug}`

  return (
    <article
      className={cn(
        'border border-border rounded-lg overflow-hidden bg-card hover:cursor-pointer',
        className,
      )}
      ref={card.ref}
    >
      <div className="relative w-full aspect-square bg-muted">
        {avatar && typeof avatar === 'object' ? (
          <Media
            resource={avatar}
            fill
            alt={displayName || ''}
            htmlElement={null}
            imgClassName="object-cover"
            pictureClassName="absolute inset-0"
            size="33vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground text-sm">
            {t('noPhoto')}
          </div>
        )}
      </div>
      <div className="p-4">
        {displayName && (
          <div className="prose">
            <h2 className="not-prose text-xl font-semibold mb-1">
              <Link className="not-prose" href={href} ref={link.ref}>
                {displayName}
              </Link>
            </h2>
          </div>
        )}
        {profession && <p className="text-sm text-muted-foreground mb-2">{profession}</p>}
        {description && <p className="text-sm line-clamp-3">{description.replace(/\s/g, ' ')}</p>}
      </div>
    </article>
  )
}
