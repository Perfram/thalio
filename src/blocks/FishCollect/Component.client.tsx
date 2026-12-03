'use client'

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Check, Lock } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { QRCodeSVG } from 'qrcode.react'

import type { FishCollectBlock as FishCollectBlockProps, Media } from '@/payload-types'

import { Media as MediaComponent } from '@/components/Media'
import { Button } from '@/components/ui/button'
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
import { cn } from '@/utilities/ui'

type FishItem = NonNullable<FishCollectBlockProps['fish']>[number]

type Props = FishCollectBlockProps & {
  className?: string
  disableInnerContainer?: boolean
  storeUrls?: AppStoreUrls
}

/** Free collections on the site before prompting to download the app. */
const FREE_COLLECT_LIMIT = 3

/** Cards placed around the page. Extra CMS rows are ignored. */
const MAX_SCATTERED_FISH = 6

const RARITY_DOT: Record<NonNullable<FishItem['rarity']>, string> = {
  common: 'bg-emerald-500',
  uncommon: 'bg-sky-500',
  rare: 'bg-violet-500',
  epic: 'bg-amber-500',
}

type FishSpot = {
  id: string
  top: number
  left: number
  size: number
  rotate: number
  alignEnd: boolean
  labelBelow: boolean
}

function hashString(value: string) {
  let hash = 0
  for (const char of value) {
    hash = (Math.imul(31, hash) + char.charCodeAt(0)) | 0
  }
  return Math.abs(hash)
}

function offsetTopWithin(element: HTMLElement, ancestor: HTMLElement) {
  let top = 0
  let node: HTMLElement | null = element
  while (node && node !== ancestor) {
    top += node.offsetTop
    node = node.offsetParent instanceof HTMLElement ? node.offsetParent : null
  }
  return top
}

function contentGaps(host: HTMLElement) {
  const hostRect = host.getBoundingClientRect()
  const content = host.querySelector<HTMLElement>('.container') ?? host
  const contentRect = content.getBoundingClientRect()

  return {
    contentRect,
    gapTop: contentRect.top - hostRect.top,
    gapBottom: hostRect.bottom - contentRect.bottom,
  }
}

function measureSpots(root: HTMLElement, ids: string[]): FishSpot[] {
  const sections = [...root.querySelectorAll<HTMLElement>(':scope > section[data-fish-slot]')]
  const hosts = sections.length > 1 ? sections.slice(0, -1) : sections
  if (hosts.length === 0 || ids.length === 0) return []

  const rootRect = root.getBoundingClientRect()
  const size = window.innerWidth >= 768 ? 76 : 56

  const spots = ids.map((id, index) => {
    const host = hosts[index % hosts.length]!
    const cycle = Math.floor(index / hosts.length)
    const hash = hashString(`${id}-${index}`)
    const hostTop = offsetTopWithin(host, root)
    const { contentRect, gapTop, gapBottom } = contentGaps(host)
    const preferBottom = cycle % 2 === 1
    const band = preferBottom && gapBottom >= size ? 'bottom' : gapTop >= size ? 'top' : 'bottom'
    const gap = band === 'bottom' ? gapBottom : gapTop
    const bandStart = band === 'bottom' ? hostTop + host.offsetHeight - Math.max(gap, 0) : hostTop
    const room = Math.max(gap, 0)
    const top =
      room >= size ? bandStart + Math.max(4, (room - size) / 2) : Math.max(4, hostTop - size / 2)

    const contentLeft = contentRect.left - rootRect.left
    const contentRight = contentRect.right - rootRect.left
    const alignEnd = (index + (band === 'bottom' ? 1 : 0)) % 2 === 0
    const inset = 4 + (hash % 18)
    const maxLeft = Math.max(4, root.clientWidth - size - 4)
    const left = Math.min(
      maxLeft,
      Math.max(4, alignEnd ? contentRight - size - inset : contentLeft + inset),
    )

    return {
      id,
      top,
      left,
      size,
      rotate: (hash % 7) - 3,
      alignEnd,
      labelBelow: top < 20,
    }
  })

  for (let i = 0; i < spots.length; i++) {
    const spot = spots[i]!
    for (let j = 0; j < i; j++) {
      const other = spots[j]!
      const overlaps =
        Math.abs(spot.top - other.top) < size && Math.abs(spot.left - other.left) < size + 12
      if (overlaps) spot.top = other.top + size + 20
    }
  }

  return spots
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

export const FishCollectBlockClient: React.FC<Props> = ({ fish, storeUrls }) => {
  const t = useTranslations('fishCollect')
  const items = useMemo(
    () => (fish ?? []).filter((item) => item?.name && item?.image).slice(0, MAX_SCATTERED_FISH),
    [fish],
  )
  const [collectedIds, setCollectedIds] = useState<Set<string>>(() => new Set())
  const [justCollectedId, setJustCollectedId] = useState<string | null>(null)
  const [downloadModalOpen, setDownloadModalOpen] = useState(false)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [pinnedId, setPinnedId] = useState<string | null>(null)
  const [spots, setSpots] = useState<FishSpot[]>([])
  const layerRef = useRef<HTMLDivElement>(null)
  const revealTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)
  const spotKey = items.map((item, index) => item.id || `fish-${index}`).join('|')

  useLayoutEffect(() => {
    const root = layerRef.current?.parentElement
    if (!root) return

    const ids = spotKey ? spotKey.split('|') : []
    const measure = () => setSpots(measureSpots(root, ids))

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    return () => {
      observer.disconnect()
      if (revealTimeout.current) clearTimeout(revealTimeout.current)
    }
  }, [spotKey])

  useEffect(() => {
    if (!pinnedId) return

    const close = (event: PointerEvent) => {
      const target = event.target
      if (target instanceof Element && target.closest('[data-fish-card]')) return
      setPinnedId(null)
    }

    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [pinnedId])

  const collectFish = useCallback(
    (id: string) => {
      if (collectedIds.has(id)) return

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
    <aside ref={layerRef} className="pointer-events-none absolute inset-0 z-20">
      {items.map((item, index) => {
        const id = item.id || `fish-${index}`
        const spot = spots.find((entry) => entry.id === id)
        if (!spot) return null

        return (
          <ScatteredFish
            key={id}
            fish={item}
            spot={spot}
            collected={collectedIds.has(id)}
            justCollected={justCollectedId === id}
            tooltipOpen={collectedIds.has(id) && (pinnedId === id || hoveredId === id)}
            label={
              collectedIds.has(id)
                ? t('cardCollected', { name: item.name })
                : t('cardLabel', { name: item.name })
            }
            onCollect={() => collectFish(id)}
            onHover={(open) => setHoveredId(open ? id : null)}
            onToggleTooltip={() => setPinnedId((current) => (current === id ? null : id))}
          />
        )
      })}

      <DownloadAppModal
        open={downloadModalOpen}
        onOpenChange={setDownloadModalOpen}
        storeUrls={storeUrls}
      />
    </aside>
  )
}

function ScatteredFish({
  fish,
  spot,
  collected,
  justCollected,
  tooltipOpen,
  label,
  onCollect,
  onHover,
  onToggleTooltip,
}: {
  fish: FishItem
  spot: FishSpot
  collected: boolean
  justCollected: boolean
  tooltipOpen: boolean
  label: string
  onCollect: () => void
  onHover: (open: boolean) => void
  onToggleTooltip: () => void
}) {
  const t = useTranslations('fishCollect')
  const image = typeof fish.image === 'object' ? (fish.image as Media) : null
  const tooltipId = `${spot.id}-tooltip`

  return (
    <div
      data-fish-card=""
      className="pointer-events-auto absolute"
      style={{ top: spot.top, left: spot.left, width: spot.size, height: spot.size }}
      onMouseEnter={() => collected && onHover(true)}
      onMouseLeave={() => onHover(false)}
    >
      {tooltipOpen && (
        <div
          id={tooltipId}
          role="tooltip"
          className={cn(
            'absolute z-30 w-max max-w-48 rounded-xl border bg-popover px-2.5 py-2 text-left shadow-md',
            spot.alignEnd ? 'right-0' : 'left-0',
            spot.labelBelow ? 'top-full mt-2' : 'bottom-full mb-2',
          )}
        >
          <p className="text-xs font-semibold text-popover-foreground">{fish.name}</p>
          {fish.scientificName && (
            <p className="mt-0.5 text-[11px] text-muted-foreground italic">{fish.scientificName}</p>
          )}
          <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-popover-foreground">
            <span
              className={cn('size-1.5 rounded-full', RARITY_DOT[fish.rarity])}
              aria-hidden="true"
            />
            {t(fish.rarity)}
          </p>
        </div>
      )}

      <button
        type="button"
        aria-label={label}
        aria-pressed={collected}
        aria-describedby={tooltipOpen ? tooltipId : undefined}
        onClick={() => (collected ? onToggleTooltip() : onCollect())}
        className={cn(
          'relative size-full cursor-pointer overflow-hidden rounded-2xl border bg-card shadow-sm transition-[border-color,box-shadow] duration-500',
          collected
            ? 'border-amber-300/80 shadow-[0_0_0_1px_rgb(251_191_36/35%)]'
            : 'border-border hover:shadow-md',
          justCollected && 'animate-fish-gold-pulse',
        )}
        style={{ transform: `rotate(${spot.rotate}deg)` }}
      >
        {image && (
          <MediaComponent
            resource={image}
            fill
            htmlElement={null}
            size="96px"
            imgClassName={cn(
              'object-contain p-2',
              collected
                ? justCollected
                  ? 'animate-fish-reveal-pop'
                  : 'scale-100 brightness-100'
                : 'scale-95 brightness-0',
            )}
            alt=""
          />
        )}

        {!collected && (
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex size-6 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm">
              <Lock className="size-3" aria-hidden="true" />
            </span>
          </span>
        )}

        {collected && (
          <span className="absolute right-1 bottom-1 flex size-4 items-center justify-center rounded-full bg-amber-400 text-amber-950">
            <Check className="size-2.5" aria-hidden="true" />
          </span>
        )}

        <span
          className={cn(
            'absolute top-1.5 left-1.5 size-2 rounded-full ring-2 ring-card',
            RARITY_DOT[fish.rarity],
          )}
          aria-hidden="true"
        />

        {justCollected && (
          <span
            className="pointer-events-none absolute inset-1 rounded-full border-2 border-amber-300/80 animate-fish-gold-ring"
            aria-hidden="true"
          />
        )}
      </button>
    </div>
  )
}
