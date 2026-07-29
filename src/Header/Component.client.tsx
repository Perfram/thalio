'use client'
import React, { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Menu, X } from 'lucide-react'

import type { Header, Media } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { LanguageSwitcher, type LocaleAlternates } from '@/components/LanguageSwitcher'
import { Link, usePathname } from '@/i18n/navigation'
import { Logo } from '@/components/Logo/Logo'
import { cn } from '@/utilities/ui'
import { AnnouncementBanner } from './AnnouncementBanner'
import { HeaderNav } from './Nav'
import { MobileNav } from './MobileNav'

interface HeaderClientProps {
  data: Header
  logo?: (number | null) | Media
  logoDark?: (number | null) | Media
  siteName?: string | null
  localeAlternates: LocaleAlternates
  initialPath: string
}

export const HeaderClient: React.FC<HeaderClientProps> = ({
  data,
  logo,
  logoDark,
  siteName,
  localeAlternates,
  initialPath,
}) => {
  const t = useTranslations('header')
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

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
    setMobileOpen(false)
  }, [pathname])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileOpen])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <>
      {showAnnouncement && announcement && <AnnouncementBanner announcement={announcement} />}

      <header
        className={cn(
          'fixed inset-x-0 z-50',
          'top-[calc(1rem+var(--admin-bar-h)+var(--announcement-h))]',
          'md:top-[calc(1.5rem+var(--admin-bar-h)+var(--announcement-h))]',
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
              <LanguageSwitcher localeAlternates={localeAlternates} initialPath={initialPath} />
            </div>

            <button
              type="button"
              aria-label={mobileOpen ? t('closeMenuAriaLabel') : t('openMenuAriaLabel')}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((value) => !value)}
              className="flex size-10 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted lg:hidden"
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
          data={data}
          open={mobileOpen}
          onNavigate={() => setMobileOpen(false)}
          localeAlternates={localeAlternates}
          initialPath={initialPath}
        />
      </header>
    </>
  )
}
