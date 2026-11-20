import React from 'react'
import Image from 'next/image'
import { getLocale } from 'next-intl/server'

import type { Page } from '@/payload-types'
import type { LocaleCode } from '@/i18n/locales'

import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import RichText from '@/components/RichText'
import { resolveAppStoreUrls } from '@/config/appStores'
import { AppStoreButtons } from '@/heros/AppStoreButtons.client'
import { LogoMarquee } from '@/heros/HomeHero/LogoMarquee'
import { getCachedSiteSettings } from '@/SiteSettings/getCachedSiteSettings'
import { cn } from '@/utilities/ui'

const SOCIAL_PROOF_AVATARS = [
  '/images/avatars/diver-1.svg',
  '/images/avatars/diver-2.svg',
  '/images/avatars/diver-3.svg',
  '/images/avatars/diver-4.svg',
] as const

export const HighImpactHero: React.FC<Page['hero']> = async ({
  eyebrow,
  heading,
  highImpact,
  links,
  media,
  richText,
}) => {
  const locale = (await getLocale()) as LocaleCode
  const settings = await getCachedSiteSettings(locale).catch(() => null)
  const storeUrls = resolveAppStoreUrls(settings)

  const isOcean = highImpact?.theme !== 'light'
  const showAppStoreButtons = Boolean(highImpact?.showAppStoreButtons)
  const trustType = highImpact?.trustType || 'none'
  const showMetricTrust =
    trustType === 'metric' && Boolean(highImpact?.trustMetric?.trim() || highImpact?.trustLabel?.trim())
  const showPartnerTrust = trustType === 'partnerLogos'
  const hasLinks = Array.isArray(links) && links.length > 0
  const hasCtaRow = showAppStoreButtons || hasLinks
  const hasMedia = media && typeof media === 'object'

  return (
    <section
      className={cn(
        'relative -mt-[calc(7rem+var(--admin-bar-h)+var(--announcement-h))] w-full overflow-hidden pt-[calc(7rem+var(--admin-bar-h)+var(--announcement-h))] md:-mt-[calc(8rem+var(--admin-bar-h)+var(--announcement-h))] md:pt-[calc(8rem+var(--admin-bar-h)+var(--announcement-h))]',
        isOcean ? 'text-primary-foreground' : 'text-foreground',
      )}
    >
      {isOcean ? (
        <>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(155deg,#052c44_0%,var(--color-primary-950)_52%,#001018_100%)]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-35 motion-safe:animate-ocean-rays [background:repeating-linear-gradient(105deg,transparent_0_8%,rgb(178_233_255/16%)_10%,transparent_14%_28%)] mask-[linear-gradient(180deg,rgb(0_0_0/65%)_0%,transparent_80%)]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 right-0 h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(circle,rgb(32_200_255/22%)_0%,transparent_70%)] blur-2xl"
          />
        </>
      ) : (
        <>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,var(--background)_0%,color-mix(in_oklab,var(--color-primary-50)_70%,var(--background))_55%,var(--background)_100%)]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -top-20 right-0 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,rgb(32_200_255/14%)_0%,transparent_70%)] blur-2xl"
          />
        </>
      )}

      <div className="relative z-10 container py-12 md:py-16 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12 xl:gap-16">
          <div className="flex flex-col items-start gap-6 lg:col-span-6">
            {eyebrow?.trim() && (
              <span
                className={cn(
                  'inline-flex items-center rounded-full border px-3.5 py-1.5 text-xs font-semibold tracking-wider uppercase',
                  isOcean
                    ? 'border-accent-400/35 bg-accent-400/15 text-accent-300'
                    : 'border-primary-200 bg-primary-50 text-primary-900',
                )}
              >
                {eyebrow}
              </span>
            )}

            {heading && (
              <h1
                className={cn(
                  'text-4xl leading-[1.12] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl',
                  isOcean ? 'text-primary-foreground' : 'text-secondary-950',
                )}
              >
                {heading}
              </h1>
            )}

            {richText && (
              <RichText
                data={richText}
                enableGutter={false}
                className={cn(
                  'max-w-xl text-base leading-relaxed md:text-lg',
                  isOcean ? 'prose-invert text-primary-foreground/85' : 'text-muted-foreground',
                )}
              />
            )}

            {hasCtaRow && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {showAppStoreButtons && (
                  <AppStoreButtons
                    storeUrls={storeUrls}
                    buttonClassName={cn(
                      'rounded-full px-6',
                      isOcean && 'bg-accent-400 text-secondary-950 hover:bg-accent-400/90',
                    )}
                  />
                )}

                {hasLinks &&
                  links.map(({ link }, index) => {
                    const isOutline = link.appearance === 'outline'

                    return (
                      <CMSLink
                        key={index}
                        {...link}
                        size="lg"
                        className={cn(
                          'rounded-full px-6',
                          isOcean &&
                            !isOutline &&
                            !showAppStoreButtons &&
                            index === 0 &&
                            'bg-accent-400 text-secondary-950 hover:bg-accent-400/90',
                          isOcean &&
                            (isOutline || showAppStoreButtons || index > 0) &&
                            'border-primary-foreground/35 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20 hover:text-primary-foreground',
                        )}
                      />
                    )
                  })}
              </div>
            )}

            {showMetricTrust && (
              <div className="mt-2 flex flex-wrap items-center gap-4 pt-2">
                <div className="flex shrink-0" aria-hidden="true">
                  {SOCIAL_PROOF_AVATARS.map((src, index) => (
                    <div
                      key={src}
                      className={cn(
                        'relative size-9 overflow-hidden rounded-full border-2 bg-muted',
                        isOcean ? 'border-primary-950' : 'border-background',
                        index > 0 && '-ml-2.5',
                      )}
                    >
                      <Image
                        src={src}
                        alt=""
                        width={36}
                        height={36}
                        className="size-full object-cover"
                      />
                    </div>
                  ))}
                </div>

                <div className="flex flex-col">
                  {highImpact?.trustMetric && (
                    <span
                      className={cn(
                        'text-base leading-tight font-semibold tracking-tight',
                        isOcean ? 'text-primary-foreground' : 'text-foreground',
                      )}
                    >
                      {highImpact.trustMetric}
                    </span>
                  )}
                  {highImpact?.trustLabel && (
                    <span
                      className={cn(
                        'text-sm leading-snug',
                        isOcean ? 'text-primary-foreground/75' : 'text-muted-foreground',
                      )}
                    >
                      {highImpact.trustLabel}
                    </span>
                  )}
                </div>
              </div>
            )}

            {showPartnerTrust && (
              <div className="mt-3 w-full max-w-xl pt-2">
                <LogoMarquee partners={settings?.partners} />
              </div>
            )}
          </div>

          {hasMedia && (
            <div className="lg:col-span-6">
              <div
                className={cn(
                  'relative overflow-hidden rounded-3xl border shadow-2xl',
                  isOcean
                    ? 'border-primary-foreground/15 bg-primary-950/50 shadow-[0_24px_70px_rgb(0_0_0/0.45)]'
                    : 'border-border/70 bg-card shadow-[0_20px_60px_rgb(0_40_80/0.12)]',
                )}
              >
                <Media
                  resource={media}
                  preload
                  size="(min-width: 1024px) 50vw, 100vw"
                  imgClassName="h-auto w-full object-cover"
                  videoClassName="h-auto w-full object-cover"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
