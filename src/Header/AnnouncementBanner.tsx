'use client'

import React, { useEffect, useRef } from 'react'
import { ArrowRight } from 'lucide-react'
import { useTranslations } from 'next-intl'

import type { Header } from '@/payload-types'

import { CMSLink } from '@/components/Link'

type Announcement = NonNullable<Header['announcement']>

type Props = {
  announcement: Announcement
}

export const AnnouncementBanner: React.FC<Props> = ({ announcement }) => {
  const { badge, link, message } = announcement
  const t = useTranslations('header')
  const bannerRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = bannerRef.current
    if (!el) return

    const setHeight = () => {
      document.documentElement.style.setProperty('--announcement-h', `${el.offsetHeight}px`)
    }

    setHeight()
    const observer = new ResizeObserver(setHeight)
    observer.observe(el)

    return () => {
      observer.disconnect()
      document.documentElement.style.setProperty('--announcement-h', '0px')
    }
  }, [])

  if (!message) return null

  const showLink = Boolean(link?.label)

  return (
    <aside
      ref={bannerRef}
      aria-label={t('announcementAriaLabel')}
      className="fixed inset-x-0 top-[var(--admin-bar-h)] z-50 w-full bg-primary py-2.5 text-primary-foreground"
    >
      <div className="container flex justify-center px-4 md:px-6">
        <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-sm font-medium">
          {badge && (
            <span className="inline-flex h-5 w-fit shrink-0 items-center justify-center rounded-full bg-primary-foreground/15 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-primary-foreground uppercase">
              {badge}
            </span>
          )}
          <span>{message}</span>
          {showLink && link && (
            <CMSLink
              type={link.type}
              url={link.url}
              reference={link.reference}
              newTab={link.newTab}
              label={link.label}
              appearance="inline"
              className="inline-flex items-center gap-1 font-semibold underline underline-offset-4 hover:no-underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground/80 focus-visible:ring-offset-2 focus-visible:ring-offset-primary focus-visible:no-underline"
            >
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </CMSLink>
          )}
        </p>
      </div>
    </aside>
  )
}
