import React from 'react'

import type { Page } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import RichText from '@/components/RichText'

export const MediumImpactHero: React.FC<Page['hero']> = ({ heading, links, media, richText }) => {
  const hasLinks = Array.isArray(links) && links.length > 0
  const hasMedia = media && typeof media === 'object'

  return (
    <section className="container">
      <div className="mb-12 md:mb-16">
        {heading && (
          <h1 className="mb-4 max-w-3xl text-4xl font-semibold tracking-tight text-pretty md:mb-6 md:text-5xl lg:text-6xl">
            {heading}
          </h1>
        )}

        {richText && (
          <RichText
            className="max-w-xl text-lg text-muted-foreground"
            data={richText}
            enableGutter={false}
          />
        )}

        {hasLinks && (
          <ul className="mt-8 flex flex-wrap items-center gap-3">
            {links.map(({ link }, i) => {
              return (
                <li key={i}>
                  <CMSLink size="lg" {...link} />
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {hasMedia && (
        <div>
          <div className="relative aspect-16/10 overflow-hidden rounded-3xl md:aspect-5/2">
            <Media
              fill
              className="absolute inset-0 top"
              imgClassName="object-cover object-top"
              pictureClassName="absolute inset-0 size-full"
              videoClassName="size-full object-cover"
              priority
              resource={media}
              size="(min-width: 1440px) 1400px, 100vw"
            />
          </div>
          {media.caption && (
            <div className="mt-3">
              <RichText data={media.caption} enableGutter={false} />
            </div>
          )}
        </div>
      )}
    </section>
  )
}
