'use client'

import React from 'react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'

import type { Media as MediaType } from '@/payload-types'
import { Media } from '@/components/Media'
import { cn } from '@/utilities/ui'

import type { Audience } from './types'

type ProductVisualProps = {
  audience: Audience
  defaultAudience?: Audience
  diversVisual?: (number | null) | MediaType
  diveCentersVisual?: (number | null) | MediaType
  className?: string
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  audience,
  defaultAudience = 'divers',
  diversVisual,
  diveCentersVisual,
  className,
}) => {
  const t = useTranslations('homeHero.visual')
  const showWeb = audience === 'diveCenters'
  const preloadWeb = defaultAudience === 'diveCenters'

  const customWebMedia =
    diveCentersVisual && typeof diveCentersVisual === 'object' ? diveCentersVisual : null
  const customDiversMedia =
    diversVisual && typeof diversVisual === 'object' ? diversVisual : null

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
          {customWebMedia ? (
            <Media
              resource={customWebMedia}
              alt={showWeb ? customWebMedia.alt || t('webLabel') : ''}
              fill
              htmlElement={null}
              preload={preloadWeb}
              loading={preloadWeb ? undefined : 'lazy'}
              size="(min-width: 1024px) 1120px, 100vw"
              imgClassName="object-cover object-left-top"
              pictureClassName="absolute inset-0"
            />
          ) : (
            <Image
              src="/images/thalio-manager-main-hero.png"
              alt={showWeb ? t('webLabel') : ''}
              fill
              preload={preloadWeb}
              quality={85}
              loading={preloadWeb ? undefined : 'lazy'}
              sizes="(min-width: 1024px) 1120px, 100vw"
              className="object-cover object-left-top"
              draggable={false}
            />
          )}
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
          {customDiversMedia ? (
            <Media
              resource={customDiversMedia}
              alt={showWeb ? '' : customDiversMedia.alt || t('appLabel')}
              fill
              htmlElement={null}
              preload={!preloadWeb}
              loading={!preloadWeb ? undefined : 'lazy'}
              size="(min-width: 1024px) 1120px, 100vw"
              imgClassName="object-contain"
              pictureClassName="absolute inset-0"
            />
          ) : (
            <Image
              src="/images/thalio-app-main-hero.png"
              alt={showWeb ? '' : t('appLabel')}
              fill
              preload={!preloadWeb}
              quality={85}
              loading={!preloadWeb ? undefined : 'lazy'}
              sizes="(min-width: 1024px) 1120px, 100vw"
              className="object-contain"
              draggable={false}
            />
          )}
        </div>
      </div>
    </div>
  )
}
