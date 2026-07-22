import React from 'react'
import { getTranslations } from 'next-intl/server'

import type { Author } from '@/payload-types'

import { Media } from '@/components/Media'
import { getAuthorDisplayName } from '@/utilities/formatAuthors'

export const AuthorHero: React.FC<{
  author: Author
}> = async ({ author }) => {
  const { avatar, description, profession, socials } = author
  const displayName = getAuthorDisplayName(author)
  const t = await getTranslations('authors')

  return (
    <div className="container pt-24 pb-12">
      <div className="flex flex-col md:flex-row gap-8 md:gap-12 items-start max-w-4xl">
        <div className="relative w-40 h-40 shrink-0 rounded-full overflow-hidden bg-muted">
          {avatar && typeof avatar === 'object' ? (
            <Media
              resource={avatar}
              fill
              alt={displayName}
              htmlElement={null}
              imgClassName="object-cover"
              pictureClassName="absolute inset-0"
              size="160px"
            />
          ) : null}
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold">{displayName}</h1>
            {profession && <p className="text-lg text-muted-foreground mt-1">{profession}</p>}
          </div>

          {description && <p className="text-base max-w-prose">{description}</p>}

          {socials && socials.length > 0 && (
            <ul className="flex flex-wrap gap-3">
              {socials.map((social) => {
                if (!social?.url) return null

                return (
                  <li key={social.id}>
                    <a
                      className="text-sm underline underline-offset-4 hover:opacity-80"
                      href={social.url}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      {t(`social.${social.platform}`)}
                    </a>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
