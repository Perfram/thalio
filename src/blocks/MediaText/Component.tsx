import React from 'react'
import { getLocale } from 'next-intl/server'

import type { MediaTextBlock as MediaTextBlockProps } from '@/payload-types'
import type { LocaleCode } from '@/i18n/locales'

import RichText from '@/components/RichText'
import { Media } from '@/components/Media'
import { CMSLink } from '@/components/Link'
import { LogoMarquee } from '@/heros/HomeHero/LogoMarquee'
import { getCachedSiteSettings } from '@/SiteSettings/getCachedSiteSettings'
import { cn } from '@/utilities/ui'

import { ContactCardIcon } from '@/blocks/Contact/Icon'

type Props = MediaTextBlockProps & {
  className?: string
  disableInnerContainer?: boolean
  showPartners?: boolean | null
  partnersHeading?: string | null
}

const isHexDark = (hex?: string | null): boolean => {
  if (!hex || !/^#([0-9A-F]{3}){1,2}$/i.test(hex)) return false

  const raw = hex.slice(1)
  const full = raw.length === 3 ? raw.split('').map((char) => char + char).join('') : raw
  const value = Number.parseInt(full, 16)
  const r = (value >> 16) & 255
  const g = (value >> 8) & 255
  const b = value & 255

  return (r * 299 + g * 587 + b * 114) / 1000 < 150
}

export const MediaTextBlock: React.FC<Props> = async ({
  backgroundColor,
  className,
  enableIcons,
  heading,
  iconStyle,
  items,
  links,
  media,
  mediaPosition,
  partnersHeading,
  richText,
  showPartners,
}) => {
  const partners = showPartners
    ? await getCachedSiteSettings((await getLocale()) as LocaleCode)
        .then((settings) => settings.partners)
        .catch(() => null)
    : null

  const hasMedia = media && typeof media === 'object'
  const iconItems = enableIcons ? (items ?? []).filter((item) => item.title) : []
  const showIcons = iconItems.length > 0
  const isCards = iconStyle === 'cards'
  const isDark = isHexDark(backgroundColor)
  const mediaOnLeft = mediaPosition === 'left'

  return (
    <div
      className={cn(
        backgroundColor && 'py-18 md:py-24',
        className,
        isDark && 'text-primary-foreground',
      )}
      style={backgroundColor ? { backgroundColor } : undefined}
    >
      <div className="container grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className={cn('flex flex-col gap-6', mediaOnLeft && 'lg:order-2')}>
          {heading && (
            <h2 className="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl lg:text-5xl">
              {heading}
            </h2>
          )}

          {richText && (
            <RichText
              data={richText}
              enableGutter={false}
              className={cn(
                'max-w-xl text-lg',
                isDark ? 'prose-invert text-primary-foreground/85' : 'text-muted-foreground',
              )}
            />
          )}

          {showIcons && (
            <ul className={cn(isCards ? 'grid gap-6 sm:grid-cols-2' : 'flex flex-col gap-4')}>
              {iconItems.map((item, index) => (
                <li
                  key={item.id || `item-${index}`}
                  className={cn('flex gap-3', isCards ? 'flex-col' : 'items-center')}
                >
                  {item.icon &&
                    (isCards ? (
                      <div
                        className={cn(
                          'flex size-10 shrink-0 items-center justify-center rounded-full',
                          isDark
                            ? 'bg-primary-foreground/15 text-primary-foreground'
                            : 'bg-primary-50 text-primary-900',
                        )}
                      >
                        <ContactCardIcon name={item.icon} />
                      </div>
                    ) : (
                      <ContactCardIcon name={item.icon} />
                    ))}
                  {isCards ? (
                    <div className="min-w-0 space-y-1">
                      <h3 className="text-lg font-semibold tracking-tight">{item.title}</h3>
                      {item.description && (
                        <p
                          className={cn(
                            'text-sm leading-relaxed',
                            isDark ? 'text-primary-foreground/75' : 'text-muted-foreground',
                          )}
                        >
                          {item.description}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p
                      className={cn(
                        'text-base leading-relaxed',
                        isDark ? 'text-primary-foreground/85' : 'text-muted-foreground',
                      )}
                    >
                      {item.title}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}

          {Array.isArray(links) && links.length > 0 && (
            <ul className="flex flex-wrap items-center gap-3">
              {links.map(({ link }, i) => (
                <li key={i}>
                  <CMSLink size="lg" {...link} />
                </li>
              ))}
            </ul>
          )}

          {showPartners && (
            <div className="w-full max-w-xl space-y-4">
              {partnersHeading && (
                <p
                  className={cn(
                    'text-sm font-medium tracking-wide uppercase',
                    isDark ? 'text-primary-foreground/75' : 'text-muted-foreground',
                  )}
                >
                  {partnersHeading}
                </p>
              )}
              <LogoMarquee partners={partners ?? undefined} />
            </div>
          )}
        </div>

        {hasMedia && (
          <div className={cn(mediaOnLeft && 'lg:order-1')}>
            <div className="relative overflow-hidden rounded-3xl">
              <Media
                resource={media}
                imgClassName="h-auto w-full object-cover"
                videoClassName="h-auto w-full object-cover"
                size="(min-width: 1024px) 50vw, 100vw"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
