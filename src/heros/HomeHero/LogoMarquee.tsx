'use client'

import React from 'react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'

import { Marquee } from '@/components/ui/marquee'
import { cn } from '@/utilities/ui'

const LOGOS = [
  {
    src: '/images/deep-ocean-logo.png',
    name: 'Deep Ocean',
    href: 'https://www.deepoceandiver.es/',
  },
  {
    src: '/images/deepfin-tenerife-logo.png',
    name: 'Deepfin Tenerife',
    href: 'https://deepfintenerife.es/',
  },
  {
    src: '/images/dream-dive-logo.png',
    name: 'Dream Dive',
    href: 'https://www.dreamdive.es/',
  },
  {
    src: '/images/epir-plongee-logo.png',
    name: 'Epir Plongée',
    href: 'https://epirplongee.com/',
  },
  {
    src: '/images/fuerteventura-buceo-logo.png',
    name: 'Fuerteventura Buceo',
    href: 'https://fuerteventurabuceo.com/',
  },
  {
    src: '/images/orca-diving-logo.png',
    name: 'Orca Diving',
    href: 'https://www.orcadiving.net/',
  },
  {
    src: '/images/reefing-project-logo.png',
    name: 'Reefing Project',
    href: 'https://reefingproject.com/',
  },
  {
    src: '/images/te-moana-expeditions-logo.png',
    name: 'Te Moana Expeditions',
    href: 'https://temoanaexpeditions.com/',
  },
] as const

type LogoMarqueeProps = {
  className?: string
}

export const LogoMarquee: React.FC<LogoMarqueeProps> = ({ className }) => {
  const t = useTranslations('homeHero')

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
      <Marquee className="[--duration:32s] [--gap:2.5rem] p-0 md:[--gap:3.5rem]" pauseOnHover>
        {LOGOS.map((logo) => (
          <a
            key={logo.name}
            href={logo.href}
            target="_blank"
            rel="nofollow noopener noreferrer"
            aria-label={logo.name}
            className="shrink-0 transition-[filter,opacity] duration-300 grayscale opacity-70 hover:grayscale-0 hover:opacity-100"
          >
            <Image
              src={logo.src}
              alt={logo.name}
              width={300}
              height={300}
              className="h-10 w-auto rounded-xl object-contain md:h-12"
            />
          </a>
        ))}
      </Marquee>
    </div>
  )
}
