import React from 'react'
import { useTranslations } from 'next-intl'

import type { Media } from '@/payload-types'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import { cn } from '@/utilities/ui'

interface Props {
  className?: string
  loading?: 'lazy' | 'eager'
  priority?: 'auto' | 'high' | 'low'
  /** Logo for dark backgrounds (SiteSettings.logo). */
  logo?: (number | null) | Media
  /** Logo for light backgrounds (SiteSettings.logoDark). Falls back to `logo`. */
  logoDark?: (number | null) | Media
  siteName?: string | null
  /**
   * Which background the logo sits on. `light` (default) renders the
   * light-background logo; `dark` renders the dark-background logo (e.g. footer).
   */
  theme?: 'light' | 'dark'
}

const DEFAULT_LOGO_SRC =
  'https://raw.githubusercontent.com/payloadcms/payload/3.x/packages/ui/src/assets/payload-logo-light.svg'

const resolve = (logo?: (number | null) | Media): string | null =>
  logo && typeof logo === 'object' && logo.url ? getMediaUrl(logo.url, logo.updatedAt) : null

export const Logo = (props: Props) => {
  const { loading = 'lazy', priority = 'low', className, logo, logoDark, siteName, theme = 'light' } =
    props

  const t = useTranslations('common')
  const alt = siteName ? t('logoAlt', { siteName }) : t('logo')

  // Per SiteSettings semantics: `logo` is for dark backgrounds, `logoDark` for light.
  const darkBgLogo = resolve(logo)
  const lightBgLogo = resolve(logoDark) || darkBgLogo

  const shared = {
    alt,
    loading,
    fetchPriority: priority,
    decoding: 'async' as const,
  }

  // No custom logo configured -> bundled fallback SVG (light-colored).
  if (!darkBgLogo && !lightBgLogo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        {...shared}
        width={193}
        height={34}
        className={cn(
          'max-w-37.5 h-[34px] w-full',
          // The bundled SVG is light; invert it on light backgrounds.
          theme === 'light' && 'invert',
          className,
        )}
        src={DEFAULT_LOGO_SRC}
      />
    )
  }

  const src =
    theme === 'dark'
      ? darkBgLogo || lightBgLogo || DEFAULT_LOGO_SRC
      : lightBgLogo || darkBgLogo || DEFAULT_LOGO_SRC

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...shared} className={cn('h-[34px] w-auto', className)} src={src} />
  )
}
