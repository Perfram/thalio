'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'

import { Button } from '@/components/ui/button'
import { OceanAtmosphere } from '@/components/OceanAtmosphere'
import { Link } from '@/i18n/navigation'
import { cn } from '@/utilities/ui'

import { AudienceStats } from './AudienceStats'
import { AudienceSwitcherHint } from './AudienceSwitcherHint'
import { LogoMarquee } from './LogoMarquee'
import { ProductVisual } from './ProductVisual'
import type { Audience } from './types'
import { useAppStoreTarget } from './useAppStoreTarget'
import { APP_STORE_URL, PLAY_STORE_URL } from '@/config/appStores'

export const HomeHeroClient: React.FC = () => {
  const t = useTranslations('homeHero')
  const [audience, setAudience] = useState<Audience>('diveCenters')
  const storeTarget = useAppStoreTarget()
  const isDiveCenters = audience === 'diveCenters'
  const showAppStore = storeTarget === 'appStore' || storeTarget === 'both'
  const showGooglePlay = storeTarget === 'googlePlay' || storeTarget === 'both'

  return (
    <section className="relative -mt-[calc(7rem+var(--admin-bar-h)+var(--announcement-h))] w-full overflow-hidden pt-[calc(7rem+var(--admin-bar-h)+var(--announcement-h))] text-primary-foreground md:-mt-[calc(8rem+var(--admin-bar-h)+var(--announcement-h))] md:pt-[calc(8rem+var(--admin-bar-h)+var(--announcement-h))]">
      <OceanAtmosphere />

      <div className="relative z-10 container py-16 pb-24 md:pb-32">
        <div className="flex flex-col items-center gap-10 md:gap-14">
          <div className="relative z-10 flex w-full flex-col items-center gap-6 text-center md:gap-8">
            <div className="relative inline-flex">
              <AudienceSwitcherHint label={t('switcherHint')} />
              <div
                role="radiogroup"
                aria-label={t('switcherAriaLabel')}
                className="inline-flex rounded-full border border-secondary-50/40 bg-secondary-50/35 p-1 backdrop-blur-sm"
              >
                {(
                  [
                    { id: 'diveCenters' as const, label: t('forDiveCenters') },
                    { id: 'divers' as const, label: t('forDivers') },
                  ] as const
                ).map(({ id, label }) => {
                  const selected = audience === id

                  return (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setAudience(id)}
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

            <div className="relative flex w-full max-w-3xl flex-col items-center gap-4 px-10 md:gap-5 sm:px-14 lg:px-16">
              <Image
                src="/images/thalio-fish-1.png"
                alt=""
                width={205}
                height={309}
                aria-hidden
                className="pointer-events-none absolute -left-2 -top-6 w-14 select-none motion-safe:animate-ocean-surface sm:-left-6 sm:-top-16 sm:w-16 md:w-20 lg:-left-10 lg:w-24"
              />

              <h1 className="text-4xl leading-[1.2] font-semibold tracking-tight text-pretty text-secondary-950 md:text-6xl md:leading-[1.15] lg:text-7xl lg:leading-[1.12]">
                {t('headline')}
              </h1>

              <div className="relative min-h-[4.5rem] w-full max-w-2xl md:min-h-[5.5rem]">
                <p
                  className={cn(
                    'absolute inset-x-0 top-0 text-base leading-relaxed text-pretty text-primary-foreground md:text-xl',
                    isDiveCenters
                      ? 'opacity-100 motion-safe:transition-opacity motion-safe:duration-300'
                      : 'pointer-events-none opacity-0 transition-none',
                  )}
                >
                  {t('diveCenters.subhead')}
                </p>
                <p
                  className={cn(
                    'absolute inset-x-0 top-0 text-base leading-relaxed text-pretty text-primary-foreground md:text-xl',
                    !isDiveCenters
                      ? 'opacity-100 motion-safe:transition-opacity motion-safe:duration-300'
                      : 'pointer-events-none opacity-0 transition-none',
                  )}
                >
                  {t('divers.subhead')}
                </p>
              </div>
            </div>

            <div className="relative flex min-h-[7rem] w-full max-w-xl flex-col items-center justify-center md:min-h-[3rem]">
              <div
                className={cn(
                  'flex flex-wrap items-center justify-center gap-3',
                  isDiveCenters
                    ? 'relative opacity-100 motion-safe:transition-opacity motion-safe:duration-300'
                    : 'pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-none',
                )}
              >
                <Button asChild size="lg" className="rounded-full px-6">
                  <Link href="/schedule-demo">{t('diveCenters.primaryCta')}</Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="rounded-full border-primary-foreground/35 bg-primary-foreground/10 px-6 text-primary-foreground hover:bg-primary-foreground/20 hover:text-primary-foreground"
                >
                  <Link href="/for-dive-centers">{t('diveCenters.secondaryCta')}</Link>
                </Button>
              </div>

              <div
                className={cn(
                  'flex flex-wrap items-center justify-center gap-3',
                  !isDiveCenters
                    ? 'relative opacity-100 motion-safe:transition-opacity motion-safe:duration-300'
                    : 'pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-none',
                )}
              >
                <Button asChild size="lg" className="rounded-full px-6">
                  <Link href="#">{t('divers.primaryCta')}</Link>
                </Button>
                {showAppStore && (
                  <Button
                    asChild
                    variant="outline"
                    size="lg"
                    className="rounded-full border-primary-foreground/35 bg-primary-foreground/10 px-5 text-primary-foreground hover:bg-primary-foreground/20 hover:text-primary-foreground"
                  >
                    <a
                      href={APP_STORE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t('divers.appStore')}
                    >
                      {t('divers.appStore')}
                    </a>
                  </Button>
                )}
                {showGooglePlay && (
                  <Button
                    asChild
                    variant="outline"
                    size="lg"
                    className="rounded-full border-primary-foreground/35 bg-primary-foreground/10 px-5 text-primary-foreground hover:bg-primary-foreground/20 hover:text-primary-foreground"
                  >
                    <a
                      href={PLAY_STORE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t('divers.googlePlay')}
                    >
                      {t('divers.googlePlay')}
                    </a>
                  </Button>
                )}
              </div>
            </div>

            <div className="relative flex min-h-[5.5rem] w-full min-w-0 items-center justify-center pt-2 md:min-h-[4.5rem] md:px-6 lg:px-12">
              <div
                className={cn(
                  'w-full',
                  isDiveCenters
                    ? 'relative opacity-100 motion-safe:transition-opacity motion-safe:duration-300'
                    : 'pointer-events-none absolute inset-0 flex items-center opacity-0 transition-none',
                )}
              >
                <LogoMarquee />
              </div>
              <div
                className={cn(
                  'w-full',
                  !isDiveCenters
                    ? 'relative opacity-100 motion-safe:transition-opacity motion-safe:duration-300'
                    : 'pointer-events-none absolute inset-0 flex items-center opacity-0 transition-none',
                )}
              >
                <AudienceStats />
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
              className="pointer-events-none absolute -right-18 -top-6 z-10 w-20 -rotate-90 select-none motion-safe:animate-ocean-surface sm:-top-8 sm:w-24 md:w-28 lg:w-32 [animation-delay:1s]"
            />
            <ProductVisual audience={audience} className="relative w-full min-w-0" />
          </div>
        </div>
      </div>
    </section>
  )
}
