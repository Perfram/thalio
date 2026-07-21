'use client'

import React from 'react'
import { useTranslations } from 'next-intl'

import { cn } from '@/utilities/ui'

type AudienceStatsProps = {
  className?: string
}

export const AudienceStats: React.FC<AudienceStatsProps> = ({ className }) => {
  const t = useTranslations('homeHero.stats')

  const stats = [
    { value: t('diversValue'), label: t('diversLabel') },
    { value: t('speciesValue'), label: t('speciesLabel') },
    { value: t('centersValue'), label: t('centersLabel') },
  ] as const

  return (
    <ul
      className={cn(
        'grid w-full grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-4',
        className,
      )}
    >
      {stats.map(({ value, label }) => (
        <li key={label} className="flex flex-col items-center gap-1 text-center">
          <span className="text-2xl font-semibold tracking-tight text-primary-foreground md:text-3xl">
            {value}
          </span>
          <span className="text-sm text-primary-foreground/70 md:text-base">{label}</span>
        </li>
      ))}
    </ul>
  )
}
