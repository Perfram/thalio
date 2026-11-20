'use client'
import React, { useEffect, useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Menu, X } from 'lucide-react'

import type { Header, Media } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import { Link, usePathname } from '@/i18n/navigation'
import { Logo } from '@/components/Logo/Logo'
import type { RouteAlternatesMap } from '@/utilities/getLocalizedDocumentPaths'
import { cn } from '@/utilities/ui'
import { AnnouncementBanner } from './AnnouncementBanner'
import { HeaderNav } from './Nav'
import { MOBILE_NAV_ID, MobileNav } from './MobileNav'

const DESKTOP_NAV_MQ = '(min-width: 64rem)'

interface HeaderClientProps {
  data: Header
  logo?: (number | null) | Media
  logoDark?: (number | null) | Media
  routeAlternates?: RouteAlternatesMap
  siteName?: string | null
}

export const HeaderClient: React.FC<HeaderClientProps> = ({
  data,
  logo,
  logoDark,
  routeAlternates,
  siteName,
}) => {
  const t = useTranslations('header')
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [openForPathname, setOpenForPathname] = useState<string | null>(null)
  const mobileOpen = openForPathname === pathname
  const setMobileOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    const shouldOpen = typeof next === 'function' ? next(mobileOpen) : next
    setOpenForPathname(shouldOpen ? pathname : null)
  }
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  const ctaLink = data?.ctaLink
  const announcement = data?.announcement
  const showAnnouncement = Boolean(announcement?.enabled && announcement?.message)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_NAV_MQ)
    const onChange = () => {
      if (mq.matches) setOpenForPathname(null)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (!mobileOpen) return

    const { overflow, position, top, width, paddingRight } = document.body.style
    const scrollY = window.scrollY
    const scrollbarGap = window.innerWidth - document.documentElement.clientWidth

    document.body.style.overflow = 'hidden'
    document.body.style.position = 'fixed'
    document.body.style.top = `-${scrollY}px`
    document.body.style.width = '100%'
    if (scrollbarGap > 0) document.body.style.paddingRight = `${scrollbarGap}px`

    return () => {
      document.body.style.overflow = overflow
      document.body.style.position = position
      document.body.style.top = top
      document.body.style.width = width
      document.body.style.paddingRight = paddingRight
      window.scrollTo(0, scrollY)
    }
  }, [mobileOpen])

  useEffect(() => {
    if (!mobileOpen) return

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (triggerRef.current?.contains(target) || panelRef.current?.contains(target)) return
      setOpenForPathname(null)
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenForPathname(null)
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [mobileOpen])

  return (
    <>
      {showAnnouncement && announcement && <AnnouncementBanner announcement={announcement} />}

      {mobileOpen && (
        <div
          aria-hidden
          className="fixed inset-0 z-40 bg-secondary-950/15 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <header
        className={cn(
          'fixed inset-x-0 z-50',
          'top-[calc(var(--header-inset)+var(--admin-bar-h)+var(--announcement-h))]',
        )}
      >
        <div className="container">
          <div
            className={cn(
              'relative isolate flex items-center justify-between gap-4 rounded-full border border-primary-100/60 bg-background/70 px-5 py-3 shadow-[0_8px_30px_rgb(0_191_255/0.12)] backdrop-blur-md transition-all duration-300 md:px-7 md:py-3.5',
              scrolled && 'bg-background/90 shadow-[0_10px_35px_rgb(0_191_255/0.18)]',
            )}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-full"
            >
              <div className="absolute -top-10 left-0 h-24 w-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgb(255_255_255/55%)_0%,transparent_70%)] motion-safe:animate-ocean-surface" />
            </div>

            <Link
              aria-label={t('homeAriaLabel')}
              href="/"
              className="flex shrink-0 items-center gap-2"
            >
              <Logo
                loading="eager"
                priority="high"
                logo={logo}
                logoDark={logoDark}
                siteName={siteName}
                className="h-9 w-auto md:h-10"
              />
            </Link>

            <HeaderNav data={data} className="hidden lg:flex" />

            <div className="hidden shrink-0 items-center gap-4 lg:flex">
              {ctaLink?.label && (
                <CMSLink {...ctaLink} appearance={ctaLink.appearance || 'default'} size="default" />
              )}
              <LanguageSwitcher routeAlternates={routeAlternates} />
            </div>

            <button
              ref={triggerRef}
              type="button"
              aria-label={mobileOpen ? t('closeMenuAriaLabel') : t('openMenuAriaLabel')}
              aria-expanded={mobileOpen}
              aria-controls={MOBILE_NAV_ID}
              onClick={() => setMobileOpen((value) => !value)}
              className="flex size-11 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted lg:hidden"
            >
              {mobileOpen ? (
                <X className="size-5" aria-hidden="true" />
              ) : (
                <Menu className="size-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <MobileNav
          ref={panelRef}
          data={data}
          open={mobileOpen}
          routeAlternates={routeAlternates}
          onNavigate={() => setMobileOpen(false)}
        />
      </header>
    </>
  )
}
