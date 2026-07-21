'use client'

import React from 'react'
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
    <div
      aria-label={t('ariaLabel')}
      className={cn(
        'relative w-full overflow-hidden rounded-xl border border-primary-foreground/20 md:rounded-2xl',
        className,
      )}
    >
      <div className="relative aspect-video w-full">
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
            src="/thalio_manager_screenshot-iINd6ikv.png"
            alt={t('webLabel')}
            className="size-full object-cover object-left-top"
            draggable={false}
          />
        </div>

        <div
          aria-hidden={showWeb}
          className={cn(
            'absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary-950 via-primary-800 to-accent-400/40 p-6 md:p-10',
            showWeb
              ? 'pointer-events-none opacity-0 transition-none'
              : 'opacity-100 motion-safe:transition-opacity motion-safe:duration-[400ms]',
          )}
        >
          <div className="relative flex h-full max-h-[90%] w-[min(42%,11rem)] flex-col overflow-hidden rounded-[1.5rem] border border-primary-foreground/20 bg-primary-950 shadow-xl md:w-[min(36%,14rem)] md:rounded-[2rem]">
            <div className="mx-auto mt-2 h-1.5 w-16 rounded-full bg-primary-foreground/20 md:mt-3" />
            <div className="flex flex-1 flex-col gap-2 p-3 md:gap-3 md:p-4">
              <span className="text-center text-[10px] font-medium text-primary-foreground/80 md:text-xs">
                {t('appLabel')}
              </span>
              <div className="flex-1 rounded-xl bg-primary-foreground/10" />
              <div className="grid grid-cols-3 gap-1.5">
                <div className="aspect-square rounded-lg bg-accent-400/80" />
                <div className="aspect-square rounded-lg bg-primary-foreground/15" />
                <div className="aspect-square rounded-lg bg-primary-foreground/15" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
