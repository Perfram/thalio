'use client'

import React from 'react'
import { useTranslations } from 'next-intl'

import type { Page } from '@/payload-types'
import { cn } from '@/utilities/ui'

type CmsStatItem = NonNullable<Page['hero']['stats']>[number]

type AudienceStatsProps = {
  className?: string
  items?: CmsStatItem[] | null
}

export const AudienceStats: React.FC<AudienceStatsProps> = ({ className, items }) => {
  const t = useTranslations('homeHero.stats')

  const validCmsItems = (items ?? []).filter((item) => item?.value && item?.label)

  const stats =
    validCmsItems.length > 0
      ? validCmsItems.map((item, idx) => ({
          id: item.id || `${item.label}-${idx}`,
          value: item.value,
          label: item.label,
        }))
      : [
          { id: 'divers', value: t('diversValue'), label: t('diversLabel') },
          { id: 'species', value: t('speciesValue'), label: t('speciesLabel') },
          { id: 'regions', value: t('regionsValue'), label: t('regionsLabel') },
        ]

  const gridColsClass =
    stats.length === 1
      ? 'sm:grid-cols-1'
      : stats.length === 2
        ? 'sm:grid-cols-2'
        : stats.length >= 4
          ? 'sm:grid-cols-2 lg:grid-cols-4'
          : 'sm:grid-cols-3'

  return (
    <ul className={cn('grid w-full grid-cols-1 gap-6 sm:gap-4', gridColsClass, className)}>
      {stats.map(({ id, value, label }) => (
        <li key={id} className="flex flex-col items-center gap-1 text-center">
          <span className="text-2xl font-semibold tracking-tight text-primary-foreground md:text-3xl">
            {value}
          </span>
          <span className="text-sm text-primary-foreground/70 md:text-base">{label}</span>
        </li>
      ))}
    </ul>
  )
}
