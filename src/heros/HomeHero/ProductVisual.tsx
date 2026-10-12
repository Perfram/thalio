'use client'

import React from 'react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'

import { cn } from '@/utilities/ui'

import type { Audience } from './types'

type ProductVisualProps = {
  audience: Audience
  className?: string
}

export const ProductVisual: React.FC<ProductVisualProps> = ({ audience, className }) => {
  const t = useTranslations('homeHero.visual')
  const showWeb = audience === 'diveCenters'

  return (
    <div aria-label={t('ariaLabel')} className={cn('relative w-full', className)}>
      <div className="relative aspect-[1920/1253] w-full">
        <div
          aria-hidden={!showWeb}
          className={cn(
            'absolute inset-0',
            showWeb
              ? 'opacity-100 motion-safe:transition-opacity motion-safe:duration-[400ms]'
              : 'pointer-events-none opacity-0 transition-none',
          )}
        >
          <img
            src="/images/thalio-manager-main-hero.png"
            alt={showWeb ? t('webLabel') : ''}
            className="size-full object-cover object-left-top"
            draggable={false}
          />
        </div>

        <div
          aria-hidden={showWeb}
          className={cn(
            'absolute inset-0',
            showWeb
              ? 'pointer-events-none opacity-0 transition-none'
              : 'opacity-100 motion-safe:transition-opacity motion-safe:duration-[400ms]',
          )}
        >
          <Image
            src="/images/thalio-app-main-hero.png"
            alt={showWeb ? '' : t('appLabel')}
            fill
            quality={100}
            sizes="(min-width: 1024px) 1120px, 100vw"
            className="object-contain"
            draggable={false}
          />
        </div>
      </div>
    </div>
  )
}
