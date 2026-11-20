'use client'

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import Autoplay from 'embla-carousel-autoplay'
import { Check, Lock } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { QRCodeSVG } from 'qrcode.react'

import type { FishCollectBlock as FishCollectBlockProps, Media } from '@/payload-types'

import { Media as MediaComponent } from '@/components/Media'
import { Button } from '@/components/ui/button'
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { APP_STORE_URL, PLAY_STORE_URL, type AppStoreUrls } from '@/config/appStores'
import { useAppStoreTarget } from '@/utilities/useAppStoreTarget'
import { usePrefersReducedMotion } from '@/utilities/usePrefersReducedMotion'
import { cn } from '@/utilities/ui'

type FishItem = NonNullable<FishCollectBlockProps['fish']>[number]

type Props = FishCollectBlockProps & {
  className?: string
  disableInnerContainer?: boolean
  storeUrls?: AppStoreUrls
}

/** Free collections on the site before prompting to download the app. */
const FREE_COLLECT_LIMIT = 3

/**
 * How many cards fit in the carousel row. Keep in sync with CarouselItem basis classes.
 * Mobile `basis-[42%]` shows two full cards; xl `basis-1/6` shows six.
 */
function getVisibleFishCount(width: number) {
  if (width >= 1280) return 6
  if (width >= 1024) return 5
  if (width >= 768) return 4
  if (width >= 640) return 3
  return 2
}

function subscribeViewport(onStoreChange: () => void) {
  window.addEventListener('resize', onStoreChange)
  return () => window.removeEventListener('resize', onStoreChange)
}

function useVisibleFishCount() {
  return useSyncExternalStore(
    subscribeViewport,
    () => getVisibleFishCount(window.innerWidth),
    () => 2,
  )
}

const RARITY_STYLES: Record<NonNullable<FishItem['rarity']>, { className: string }> = {
  common: {
    className: 'bg-emerald-500/90 text-white',
  },
  uncommon: {
    className: 'bg-sky-500/90 text-white',
  },
  rare: {
    className: 'bg-violet-500/90 text-white',
  },
  epic: {
    className: 'bg-amber-500/90 text-white',
  },
}

const SPARK_POSITIONS = [
  'top-[18%] left-[22%]',
  'top-[24%] right-[18%]',
  'top-[48%] left-[12%]',
  'top-[52%] right-[14%]',
  'bottom-[22%] left-[28%]',
  'bottom-[18%] right-[24%]',
] as const

function FishCard({
  fish,
  collected,
  justCollected,
  onCollect,
}: {
  fish: FishItem
  collected: boolean
  justCollected: boolean
  onCollect: () => void
}) {
  const rarity = RARITY_STYLES[fish.rarity]
  const image = typeof fish.image === 'object' ? (fish.image as Media) : null
  const t = useTranslations('fishCollect')

  return (
    <article
      className={cn(
        'flex h-full flex-col overflow-hidden rounded-xl border bg-card transition-[border-color,box-shadow] duration-500',
        collected ? 'border-amber-300/80 shadow-[0_0_0_1px_rgb(251_191_36/30%)]' : 'border-border',
        justCollected && 'animate-fish-gold-pulse',
      )}
    >
      <div
        className={cn(
          'relative aspect-square overflow-hidden bg-muted-100',
          justCollected && 'animate-fish-gold-pulse',
        )}
      >
        {image && (
          <MediaComponent
            resource={image}
            fill
            imgClassName={cn(
              'object-contain p-3 sm:p-4',
              collected
                ? justCollected
                  ? 'animate-fish-reveal-pop'
                  : 'scale-100 brightness-100'
                : 'scale-95 brightness-0 transition-all duration-500 ease-out',
            )}
            alt={fish.name}
          />
        )}

        {!collected && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="flex size-7 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm sm:size-8">
              <Lock className="size-3 sm:size-3.5" aria-hidden="true" />
            </div>
          </div>
        )}

        {justCollected && (
          <>
            <div
              className="pointer-events-none absolute inset-3 rounded-full border-2 border-amber-300/80 animate-fish-gold-ring"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 bg-linear-to-r from-transparent via-amber-100/70 to-transparent animate-fish-shimmer"
              aria-hidden="true"
            />
            {SPARK_POSITIONS.map((pos, i) => (
              <span
                key={pos}
                className={cn(
                  'pointer-events-none absolute size-1.5 rounded-full bg-amber-300 shadow-[0_0_8px_rgb(251_191_36)] animate-fish-spark',
                  pos,
                )}
                style={{ animationDelay: `${i * 45}ms` }}
                aria-hidden="true"
              />
            ))}
          </>
        )}

        <span
          className={cn(
            'absolute top-2 right-2 rounded-full px-2 py-0.5 text-[10px] font-medium sm:text-xs',
            rarity.className,
          )}
        >
          {t(fish.rarity)}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-2.5 sm:p-3">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold leading-tight">{fish.name}</h3>
          {fish.scientificName && (
            <p className="mt-0.5 truncate text-xs text-muted-foreground italic">
              {fish.scientificName}
            </p>
          )}
        </div>

        <Button
          type="button"
          size="sm"
          variant={collected ? 'outline' : 'default'}
          className={cn(
            'mt-auto h-8 w-full text-xs transition-all duration-300',
            collected &&
              'pointer-events-none border-amber-400/70 bg-amber-50 text-amber-900 hover:bg-amber-50',
            justCollected && 'animate-fish-gold-pulse',
          )}
          disabled={collected}
          onClick={onCollect}
        >
          {collected ? (
            <>
              <Check className="size-3.5" aria-hidden="true" />
              {t('collected')}
            </>
          ) : (
            t('collect')
          )}
        </Button>
      </div>
    </article>
  )
}

function DownloadAppModal({
  open,
  onOpenChange,
  storeUrls,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  storeUrls?: AppStoreUrls
}) {
  const t = useTranslations('fishCollect.downloadModal')
  const tDivers = useTranslations('homeHero.divers')
  const storeTarget = useAppStoreTarget()
  const showAppStore = storeTarget === 'appStore' || storeTarget === 'both'
  const showGooglePlay = storeTarget === 'googlePlay' || storeTarget === 'both'
  const showBothQr = showAppStore && showGooglePlay
  const appStoreUrl = storeUrls?.appStoreUrl || APP_STORE_URL
  const playStoreUrl = storeUrls?.playStoreUrl || PLAY_STORE_URL

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
          <DialogDescription>{t('description')}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-2 py-2">
          <div className={cn('flex w-full justify-center gap-4', showBothQr && 'flex-wrap')}>
            {showAppStore && (
              <div className="flex flex-col items-center gap-1.5">
                <div className="rounded-xl border bg-white p-3 shadow-sm">
                  <QRCodeSVG
                    value={appStoreUrl}
                    size={showBothQr ? 128 : 168}
                    level="M"
                    marginSize={2}
                    title={t('qrAppStoreTitle')}
                  />
                </div>
                {showBothQr && (
                  <span className="text-[11px] text-muted-foreground">{tDivers('appStore')}</span>
                )}
              </div>
            )}
            {showGooglePlay && (
              <div className="flex flex-col items-center gap-1.5">
                <div className="rounded-xl border bg-white p-3 shadow-sm">
                  <QRCodeSVG
                    value={playStoreUrl}
                    size={showBothQr ? 128 : 168}
                    level="M"
                    marginSize={2}
                    title={t('qrGooglePlayTitle')}
                  />
                </div>
                {showBothQr && (
                  <span className="text-[11px] text-muted-foreground">{tDivers('googlePlay')}</span>
                )}
              </div>
            )}
          </div>
          <p className="text-center text-xs text-muted-foreground">{t('qrHint')}</p>
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
          {showAppStore && (
            <Button asChild className="w-full">
              <a
                href={appStoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={tDivers('appStore')}
              >
                {tDivers('appStore')}
              </a>
            </Button>
          )}
          {showGooglePlay && (
            <Button asChild variant="outline" className="w-full">
              <a
                href={playStoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={tDivers('googlePlay')}
              >
                {tDivers('googlePlay')}
              </a>
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export const FishCollectBlockClient: React.FC<Props> = ({
  className,
  description,
  fish,
  heading,
  storeUrls,
}) => {
  const items = useMemo(() => fish?.filter((item) => item?.name && item?.image) ?? [], [fish])
  const [collectedIds, setCollectedIds] = useState<Set<string>>(() => new Set())
  const [justCollectedId, setJustCollectedId] = useState<string | null>(null)
  const [downloadModalOpen, setDownloadModalOpen] = useState(false)
  const [emblaApi, setEmblaApi] = useState<CarouselApi>()
  const revealTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)
  const prefersReducedMotion = usePrefersReducedMotion()
  const visibleCount = useVisibleFishCount()
  const shouldLoop = items.length > visibleCount
  const shouldAutoplay = shouldLoop && !prefersReducedMotion

  const carouselOpts = useMemo(
    () => ({
      align: 'start' as const,
      loop: shouldLoop,
    }),
    [shouldLoop],
  )

  const carouselPlugins = useMemo(
    () =>
      shouldAutoplay
        ? [
            Autoplay({
              delay: 3500,
              stopOnInteraction: false,
              stopOnMouseEnter: true,
            }),
          ]
        : [],
    [shouldAutoplay],
  )

  useEffect(() => {
    return () => {
      if (revealTimeout.current) clearTimeout(revealTimeout.current)
    }
  }, [])

  useEffect(() => {
    const autoplay = emblaApi?.plugins()?.autoplay
    if (!autoplay) return
    if (downloadModalOpen || !shouldAutoplay) autoplay.stop()
    else autoplay.play()
  }, [downloadModalOpen, emblaApi, shouldAutoplay])

  const collectFish = useCallback(
    (id: string) => {
      if (collectedIds.has(id)) return

      // 5th collect attempt → prompt to download the app instead of collecting
      if (collectedIds.size >= FREE_COLLECT_LIMIT) {
        setDownloadModalOpen(true)
        return
      }

      setCollectedIds((prev) => {
        if (prev.has(id)) return prev
        const next = new Set(prev)
        next.add(id)
        return next
      })

      setJustCollectedId(id)
      if (revealTimeout.current) clearTimeout(revealTimeout.current)
      revealTimeout.current = setTimeout(() => {
        setJustCollectedId((current) => (current === id ? null : current))
      }, 1100)
    },
    [collectedIds],
  )

  if (items.length === 0) return null

  return (
    <div className={cn('container', className)}>
      <div className="mb-6 max-w-2xl md:mb-8">
        <h2 className="text-3xl font-medium tracking-tight md:text-5xl">{heading}</h2>
        {description && (
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground md:text-base">
            {description}
          </p>
        )}
      </div>

      <Carousel
        key={`${shouldLoop ? 'loop' : 'static'}-${shouldAutoplay ? 'auto' : 'manual'}`}
        opts={carouselOpts}
        plugins={carouselPlugins}
        setApi={setEmblaApi}
        className="w-full"
      >
        <CarouselContent className="-ml-2.5 sm:-ml-3">
          {items.map((item, index) => {
            const id = item.id || `fish-${index}`
            const collected = collectedIds.has(id)

            return (
              <CarouselItem
                key={id}
                className="basis-[42%] pl-2.5 sm:basis-[30%] sm:pl-3 md:basis-1/4 lg:basis-1/5 xl:basis-1/6"
              >
                <FishCard
                  fish={item}
                  collected={collected}
                  justCollected={justCollectedId === id}
                  onCollect={() => collectFish(id)}
                />
              </CarouselItem>
            )
          })}
        </CarouselContent>
        {shouldLoop && (
          <>
            <CarouselPrevious className="left-1 hidden size-7 border-border bg-background/90 md:flex" />
            <CarouselNext className="right-1 hidden size-7 border-border bg-background/90 md:flex" />
          </>
        )}
      </Carousel>

      <DownloadAppModal
        open={downloadModalOpen}
        onOpenChange={setDownloadModalOpen}
        storeUrls={storeUrls}
      />
    </div>
  )
}
