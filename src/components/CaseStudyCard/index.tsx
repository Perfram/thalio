'use client'

import { ArrowRight } from 'lucide-react'
import { useTranslations } from 'next-intl'
import React from 'react'

import type { CaseStudy } from '@/payload-types'

import { Media } from '@/components/Media'
import { Button } from '@/components/ui/button'
import { Link } from '@/i18n/navigation'
import { getDocumentPath } from '@/config/site'
import { cn } from '@/utilities/ui'
import useClickableCard from '@/utilities/useClickableCard'

export type CardCaseStudyData = Pick<
  CaseStudy,
  | 'slug'
  | 'title'
  | 'summary'
  | 'customerName'
  | 'location'
  | 'centerType'
  | 'customerLogo'
  | 'heroImage'
  | 'metrics'
  | 'meta'
>

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export const CaseStudyCard: React.FC<{
  className?: string
  doc?: CardCaseStudyData
  title?: string
}> = (props) => {
  const { card, link } = useClickableCard({})
  const { className, doc, title: titleFromProps } = props
  const t = useTranslations('caseStudies')

  const {
    slug,
    title,
    customerName,
    location,
    centerType,
    customerLogo,
    heroImage,
    metrics,
    meta,
  } = doc || {}

  const titleToUse = titleFromProps || title
  const href = getDocumentPath('case-studies', slug)
  const image = heroImage || meta?.image
  const logo = customerLogo && typeof customerLogo === 'object' ? customerLogo : null
  const visibleMetrics = metrics?.filter((metric) => metric.value && metric.label)?.slice(0, 3) ?? []
  const customerMeta = [centerType ? t(`centerType.${centerType}`) : null, location]
    .filter(Boolean)
    .join(' · ')

  return (
    <article
      className={cn(
        'group grid grid-cols-1 items-stretch gap-8 lg:grid-cols-2 lg:gap-12 xl:gap-16 hover:cursor-pointer',
        className,
      )}
      ref={card.ref}
    >
      <div className="flex h-full flex-col justify-between gap-8 order-2 lg:order-1 py-2">
        <div className="flex flex-col gap-5 lg:gap-6">
          {titleToUse && (
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-medium tracking-tight leading-tight text-foreground">
              <Link className="hover:text-primary transition-colors" href={href} ref={link.ref}>
                {titleToUse}
              </Link>
            </h2>
          )}

          {visibleMetrics.length > 0 && (
            <dl className="flex flex-col gap-2.5">
              {visibleMetrics.map((metric) => (
                <div
                  key={metric.id ?? `${metric.value}-${metric.label}`}
                  className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-sm sm:text-base"
                >
                  <dd className="font-semibold text-foreground">{metric.value}</dd>
                  <dt className="text-muted-foreground">{metric.label}</dt>
                </div>
              ))}
            </dl>
          )}
        </div>

        {customerName && (
          <div className="flex items-center gap-3">
            <div className="relative size-15 shrink-0 overflow-hidden rounded-xl bg-muted">
              {logo ? (
                <Media
                  resource={logo}
                  fill
                  htmlElement={null}
                  imgClassName="object-cover"
                  pictureClassName="absolute inset-0"
                  size="60px"
                />
              ) : (
                <span className="flex size-full items-center justify-center text-xs font-semibold text-muted-foreground">
                  {getInitials(customerName)}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-base font-semibold text-foreground">{customerName}</p>
              {customerMeta && <p className="text-sm text-muted-foreground">{customerMeta}</p>}
            </div>
          </div>
        )}
      </div>

      <div className="relative order-1 lg:order-2 aspect-16/10 w-full">
        <div className="absolute inset-0 overflow-hidden rounded-xl bg-muted">
          {image && typeof image !== 'string' ? (
            <Media
              resource={image}
              fill
              htmlElement={null}
              imgClassName="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              pictureClassName="absolute inset-0"
              size="(max-width: 1024px) 100vw, 50vw"
            />
          ) : (
            <div className="absolute inset-0 bg-linear-to-br from-primary-100 via-muted to-accent-100" />
          )}
        </div>

        <Button asChild variant="accent" size="default" className="absolute bottom-4 right-4 z-10 shadow-sm">
          <Link href={href}>
            {t('readCaseStudy')}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </Button>
      </div>
    </article>
  )
}
