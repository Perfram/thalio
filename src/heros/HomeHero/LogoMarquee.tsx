'use client'

import React from 'react'
import { useTranslations } from 'next-intl'

import { cn } from '@/utilities/ui'

const PLACEHOLDER_LOGOS = [
  'AquaBase',
  'ReefPoint',
  'BlueCurrent',
  'DepthWorks',
  'CoralBay',
  'TideLine',
] as const

type LogoMarqueeProps = {
  className?: string
}

export const LogoMarquee: React.FC<LogoMarqueeProps> = ({ className }) => {
  const t = useTranslations('homeHero')
  const logos = [...PLACEHOLDER_LOGOS, ...PLACEHOLDER_LOGOS]

  return (
    <div
      aria-label={t('logoMarqueeAriaLabel')}
      className={cn(
        'relative w-full overflow-hidden',
        // Fade logos into whatever sits behind — no solid color to mismatch
        '[mask-image:linear-gradient(90deg,transparent_0%,black_12%,black_88%,transparent_100%)]',
        '[-webkit-mask-image:linear-gradient(90deg,transparent_0%,black_12%,black_88%,transparent_100%)]',
        className,
      )}
    >
      <div className="home-hero-marquee flex w-max items-center gap-10 md:gap-14">
        {logos.map((name, index) => (
          <span
            key={`${name}-${index}`}
            aria-hidden={index >= PLACEHOLDER_LOGOS.length ? true : undefined}
            className="shrink-0 text-sm font-semibold tracking-wide text-primary-foreground/40 uppercase md:text-base"
          >
            {name}
          </span>
        ))}
      </div>
    </div>
  )
}
