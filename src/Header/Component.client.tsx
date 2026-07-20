'use client'
import React from 'react'
import { useTranslations } from 'next-intl'

import type { Header, Media } from '@/payload-types'

import { Link } from '@/i18n/navigation'
import { Logo } from '@/components/Logo/Logo'
import { HeaderNav } from './Nav'

interface HeaderClientProps {
  data: Header
  logo?: (number | null) | Media
  logoDark?: (number | null) | Media
  siteName?: string | null
}

export const HeaderClient: React.FC<HeaderClientProps> = ({ data, logo, logoDark, siteName }) => {
  const t = useTranslations('header')

  return (
    <header className="container relative z-20">
      <div className="py-8 flex justify-between">
        <Link aria-label={t('homeAriaLabel')} href="/">
          <Logo
            loading="eager"
            priority="high"
            logo={logo}
            logoDark={logoDark}
            siteName={siteName}
          />
        </Link>
        <HeaderNav data={data} />
      </div>
    </header>
  )
}
