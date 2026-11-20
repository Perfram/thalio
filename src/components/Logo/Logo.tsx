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

type ResolvedLogo = {
  src: string
  width?: number
  height?: number
}

const resolve = (logo?: (number | null) | Media): ResolvedLogo | null => {
  if (!logo || typeof logo !== 'object' || !logo.url) return null

  const isSvg = Boolean(logo.mimeType?.includes('svg') || logo.url.endsWith('.svg'))
  const smallVariant = !isSvg ? logo.sizes?.small : undefined
  const rawUrl = smallVariant?.url || logo.url

  return {
    src: getMediaUrl(rawUrl, logo.updatedAt),
    width: smallVariant?.width ?? logo.width ?? undefined,
    height: smallVariant?.height ?? logo.height ?? undefined,
  }
}

export const Logo = (props: Props) => {
  const { loading = 'lazy', priority = 'low', className, logo, logoDark, siteName, theme = 'light' } =
    props

  const t = useTranslations('common')
  const alt = siteName ? t('logoAlt', { siteName }) : t('logo')

  // Per SiteSettings semantics: `logo` is for dark backgrounds, `logoDark` for light.
  const darkBgLogo = resolve(logo)
  const lightBgLogo = resolve(logoDark) || darkBgLogo

  const shared = {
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
        alt={alt}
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

  const chosen = theme === 'dark' ? darkBgLogo || lightBgLogo : lightBgLogo || darkBgLogo
  const src = chosen?.src || DEFAULT_LOGO_SRC

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...shared}
      alt={alt}
      width={chosen?.width}
      height={chosen?.height}
      className={cn('h-[34px] w-auto', className)}
      src={src}
    />
  )
}
