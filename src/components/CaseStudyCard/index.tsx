'use client'
import { cn } from '@/utilities/ui'
import useClickableCard from '@/utilities/useClickableCard'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import React from 'react'

import type { CaseStudy } from '@/payload-types'

import { Media } from '@/components/Media'
import { getDocumentPath } from '@/config/site'

export type CardCaseStudyData = Pick<
  CaseStudy,
  'slug' | 'title' | 'summary' | 'customerName' | 'location' | 'centerType' | 'customerLogo' | 'heroImage' | 'metrics' | 'meta'
>

export const CaseStudyCard: React.FC<{
  className?: string
  doc?: CardCaseStudyData
  title?: string
}> = (props) => {
  const { card, link } = useClickableCard({})
  const { className, doc, title: titleFromProps } = props
  const t = useTranslations('common')
  const tCaseStudies = useTranslations('caseStudies')

  const {
    slug,
    title,
    summary,
    customerName,
    location,
    centerType,
    customerLogo,
    heroImage,
    metrics,
    meta,
  } = doc || {}

  const titleToUse = titleFromProps || title
  const teaser = summary || meta?.description
  const sanitizedTeaser = teaser?.replace(/\s/g, ' ')
  const href = getDocumentPath('case-studies', slug)
  const image = meta?.image || heroImage || customerLogo
  const primaryMetric = metrics?.[0]

  return (
    <article
      className={cn(
        'border border-border rounded-lg overflow-hidden bg-card hover:cursor-pointer h-full flex flex-col',
        className,
      )}
      ref={card.ref}
    >
      <div className="relative w-full">
        {!image && <div className="p-4 text-muted-foreground text-sm">{t('noImage')}</div>}
        {image && typeof image !== 'string' && <Media resource={image} size="33vw" />}
      </div>
      <div className="p-4 flex flex-col flex-1 gap-2">
        {(centerType || location) && (
          <div className="uppercase text-sm text-muted-foreground">
            {centerType && tCaseStudies(`centerType.${centerType}`)}
            {centerType && location && <>, &nbsp;</>}
            {location}
          </div>
        )}
        {customerName && <p className="text-sm font-medium">{customerName}</p>}
        {titleToUse && (
          <div className="prose">
            <h3>
              <Link className="not-prose" href={href} ref={link.ref}>
                {titleToUse}
              </Link>
            </h3>
          </div>
        )}
        {sanitizedTeaser && <p className="text-sm text-muted-foreground">{sanitizedTeaser}</p>}
        {primaryMetric?.value && (
          <p className="mt-auto pt-3 text-sm">
            <span className="font-semibold">{primaryMetric.value}</span>
            {primaryMetric.label && (
              <span className="text-muted-foreground"> {primaryMetric.label}</span>
            )}
          </p>
        )}
      </div>
    </article>
  )
}
