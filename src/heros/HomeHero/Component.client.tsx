'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'

import type { Page, SiteSetting } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { OceanAtmosphere } from '@/components/OceanAtmosphere'
import { Button } from '@/components/ui/button'
import type { AppStoreUrls } from '@/config/appStores'
import { AppStoreButtons } from '@/heros/AppStoreButtons.client'
import { Link } from '@/i18n/navigation'
import { cn } from '@/utilities/ui'

import { AudienceStats } from './AudienceStats'
import { AudienceSwitcherHint } from './AudienceSwitcherHint'
import { LogoMarquee } from './LogoMarquee'
import { ProductVisual } from './ProductVisual'
import type { Audience } from './types'

type OptionalHeroLink = Page['hero']['centersPrimary']

function hasCmsLink(link?: OptionalHeroLink | null): link is NonNullable<OptionalHeroLink> {
  if (!link?.label?.trim()) return false
  if (link.type === 'reference') return Boolean(link.reference?.value)
  return Boolean(link.url?.trim())
}

type HomeHeroClientProps = {
  hero?: Partial<Page['hero']>
  partners?: SiteSetting['partners']
  storeUrls?: AppStoreUrls
}

export const HomeHeroClient: React.FC<HomeHeroClientProps> = ({
  hero,
  partners,
  storeUrls,
}) => {
  const t = useTranslations('homeHero')
  const defaultAudience: Audience = hero?.audience === 'diveCenters' ? 'diveCenters' : 'divers'

  const [selectedAudience, setSelectedAudience] = useState<Audience | null>(null)
  const audience = selectedAudience ?? defaultAudience
  const isDiveCenters = audience === 'diveCenters'

  const switcherHint = hero?.switcherHint?.trim() || t('switcherHint')
  const headline = hero?.homeHeadline?.trim() || t('headline')
  const diveCentersTabLabel = hero?.centersTab?.trim() || t('forDiveCenters')
  const diversTabLabel = hero?.diversTab?.trim() || t('forDivers')
  const diveCentersSubhead = hero?.centersSubhead?.trim() || t('diveCenters.subhead')
  const diversSubhead = hero?.diversSubhead?.trim() || t('divers.subhead')

  const showStoreButtons = hero?.showStoreButtons !== false
  const showPartnerLogos = hero?.showPartnerLogos !== false

  const outlineButtonClass =
    'rounded-full border-primary-foreground/35 bg-primary-foreground/10 px-6 text-primary-foreground hover:bg-primary-foreground/20 hover:text-primary-foreground'

  return (
    <section className="relative -mt-[calc(7rem+var(--admin-bar-h)+var(--announcement-h))] w-full overflow-hidden pt-[calc(7rem+var(--admin-bar-h)+var(--announcement-h))] text-primary-foreground md:-mt-[calc(8rem+var(--admin-bar-h)+var(--announcement-h))] md:pt-[calc(8rem+var(--admin-bar-h)+var(--announcement-h))]">
      <OceanAtmosphere />

      <div className="relative z-10 container pt-16">
        <div className="flex flex-col items-center gap-10 md:gap-14">
          <div className="relative z-10 flex w-full flex-col items-center gap-6 text-center md:gap-8">
            <div className="relative inline-flex">
              <AudienceSwitcherHint label={switcherHint} />
              <div
                role="radiogroup"
                aria-label={t('switcherAriaLabel')}
                className="inline-flex rounded-full border border-secondary-50/40 bg-secondary-50/35 p-1 backdrop-blur-sm"
              >
                {(
                  [
                    { id: 'diveCenters' as const, label: diveCentersTabLabel },
                    { id: 'divers' as const, label: diversTabLabel },
                  ] as const
                ).map(({ id, label }) => {
                  const selected = audience === id

                  return (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setSelectedAudience(id)}
                      className={cn(
                        'cursor-pointer rounded-full px-4 py-2 text-xs font-medium uppercase transition-colors md:px-5',
                        selected
                          ? 'bg-accent-400 text-foreground'
                          : 'text-primary-900/60 hover:text-primary-900',
                      )}
                    >
                      {label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="relative flex w-full max-w-3xl flex-col items-center gap-4 px-10 sm:px-14 md:gap-5 lg:px-16">
              <Image
                src="/images/thalio-fish-1.png"
                alt=""
                width={205}
                height={309}
                aria-hidden
                className="pointer-events-none absolute -top-6 -left-2 w-14 select-none motion-safe:animate-ocean-surface sm:-top-16 sm:-left-6 sm:w-16 md:w-20 lg:-left-10 lg:w-24"
              />

              <h1 className="text-4xl leading-[1.2] font-semibold tracking-tight text-pretty text-secondary-950 md:text-6xl md:leading-[1.15] lg:text-7xl lg:leading-[1.12]">
                {headline}
              </h1>

              <div className="grid w-full max-w-2xl">
                <p
                  className={cn(
                    'col-start-1 row-start-1 text-base leading-relaxed text-pretty text-primary-foreground md:text-xl',
                    isDiveCenters
                      ? 'opacity-100 motion-safe:transition-opacity motion-safe:duration-300'
                      : 'pointer-events-none opacity-0 transition-none',
                  )}
                >
                  {diveCentersSubhead}
                </p>
                <p
                  className={cn(
                    'col-start-1 row-start-1 text-base leading-relaxed text-pretty text-primary-foreground md:text-xl',
                    !isDiveCenters
                      ? 'opacity-100 motion-safe:transition-opacity motion-safe:duration-300'
                      : 'pointer-events-none opacity-0 transition-none',
                  )}
                >
                  {diversSubhead}
                </p>
              </div>
            </div>

            <div className="relative flex w-full max-w-xl flex-col items-center justify-center">
              <div
                className={cn(
                  'flex flex-wrap items-center justify-center gap-3',
                  isDiveCenters
                    ? 'relative opacity-100 motion-safe:transition-opacity motion-safe:duration-300'
                    : 'pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-none',
                )}
              >
                {hasCmsLink(hero?.centersPrimary) ? (
                  <CMSLink
                    {...hero.centersPrimary}
                    appearance="default"
                    size="lg"
                    className="rounded-full px-6"
                  />
                ) : (
                  <Button asChild size="lg" className="rounded-full px-6">
                    <Link href="/schedule-demo">{t('diveCenters.primaryCta')}</Link>
                  </Button>
                )}

                {hasCmsLink(hero?.centersSecondary) ? (
                  <CMSLink
                    {...hero.centersSecondary}
                    appearance="outline"
                    size="lg"
                    className={outlineButtonClass}
                  />
                ) : (
                  <Button asChild variant="outline" size="lg" className={outlineButtonClass}>
                    <Link href="/for-dive-centers">{t('diveCenters.secondaryCta')}</Link>
                  </Button>
                )}
              </div>

              <div
                className={cn(
                  'flex flex-wrap items-center justify-center gap-3',
                  !isDiveCenters
                    ? 'relative opacity-100 motion-safe:transition-opacity motion-safe:duration-300'
                    : 'pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-none',
                )}
              >
                {showStoreButtons && (
                  <AppStoreButtons
                    appStoreLabel={hero?.appStoreLabel}
                    googlePlayLabel={hero?.googlePlayLabel}
                    storeUrls={storeUrls}
                  />
                )}

                {hasCmsLink(hero?.diversLink) ? (
                  <CMSLink
                    {...hero.diversLink}
                    appearance="outline"
                    size="lg"
                    className={cn(outlineButtonClass, 'px-5')}
                  />
                ) : (
                  <Button
                    asChild
                    variant="outline"
                    size="lg"
                    className={cn(outlineButtonClass, 'px-5')}
                  >
                    <Link href="/for-divers">{t('divers.primaryCta')}</Link>
                  </Button>
                )}
              </div>
            </div>

            <div className="relative flex min-h-[5.5rem] w-full min-w-0 items-center justify-center pt-2 md:min-h-[4.5rem] md:px-6 lg:px-12">
              {showPartnerLogos && (
                <div
                  className={cn(
                    'w-full',
                    isDiveCenters
                      ? 'relative opacity-100 motion-safe:transition-opacity motion-safe:duration-300'
                      : 'pointer-events-none absolute inset-0 flex items-center opacity-0 transition-none',
                  )}
                >
                  <LogoMarquee partners={partners} />
                </div>
              )}
              <div
                className={cn(
                  'w-full',
                  !isDiveCenters
                    ? 'relative opacity-100 motion-safe:transition-opacity motion-safe:duration-300'
                    : 'pointer-events-none absolute inset-0 flex items-center opacity-0 transition-none',
                )}
              >
                <AudienceStats items={hero?.stats} />
              </div>
            </div>
          </div>

          <div className="relative z-0 w-full min-w-0">
            <Image
              src="/images/thalio-fish-2.png"
              alt=""
              width={427}
              height={296}
              aria-hidden
              className="pointer-events-none absolute -top-6 -right-18 z-10 w-20 -rotate-90 select-none motion-safe:animate-ocean-surface [animation-delay:1s] sm:-top-8 sm:w-24 md:w-28 lg:w-32"
            />
            <ProductVisual
              audience={audience}
              defaultAudience={defaultAudience}
              diversVisual={hero?.appVisual}
              diveCentersVisual={hero?.webVisual}
              className="relative w-full min-w-0"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
