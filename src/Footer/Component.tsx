import { getCachedGlobal } from '@/utilities/getGlobals'
import { getCachedSiteSettings, DEFAULT_SITE_NAME } from '@/SiteSettings/getCachedSiteSettings'
import React from 'react'
import { getLocale, getTranslations } from 'next-intl/server'
import {
  Facebook,
  Github,
  Globe,
  Instagram,
  Linkedin,
  Twitter,
  Youtube,
  type LucideIcon,
} from 'lucide-react'

import type { LocaleCode } from '@/i18n/locales'
import { CMSLink } from '@/components/Link'
import { CookieButton } from '@/components/Cookies/FloatingButton'

const SOCIAL_ICONS: Record<string, LucideIcon> = {
  twitter: Twitter,
  linkedin: Linkedin,
  facebook: Facebook,
  instagram: Instagram,
  youtube: Youtube,
  github: Github,
  tiktok: Globe,
  other: Globe,
}

export async function Footer() {
  const locale = (await getLocale()) as LocaleCode
  const t = await getTranslations('footer')
  const footerData = await getCachedGlobal('footer', 1, locale)()
  const siteSettings = await getCachedSiteSettings(locale).catch(() => null)

  const navItems = footerData?.navItems || []
  const legalLinks = footerData?.legalLinks || []
  const socials = siteSettings?.socials || []
  const siteName = siteSettings?.siteName || DEFAULT_SITE_NAME
  const copyright = t('copyright', { year: new Date().getFullYear(), siteName })

  const ctaTitle = footerData?.ctaTitle
  const ctaDescription = footerData?.ctaDescription || siteSettings?.tagline

  const ctaLink = footerData?.ctaLink
  const ctaLabel = ctaLink?.label || t('ctaFallback')

  return (
    <footer className="mt-auto flex w-full flex-col items-center gap-14 pt-28 lg:pt-32">
      <div className="container space-y-3 text-center">
        <h2 className="text-2xl tracking-tight md:text-4xl lg:text-5xl">{ctaTitle}</h2>
        {ctaDescription && (
          <p className="mx-auto max-w-xl text-balance leading-snug text-muted-foreground">
            {ctaDescription}
          </p>
        )}
        <div>
          <CMSLink
            type={ctaLink?.type || 'custom'}
            url={ctaLink?.url || '#'}
            reference={ctaLink?.reference}
            newTab={ctaLink?.newTab}
            appearance={ctaLink?.appearance || 'default'}
            size="lg"
            className="mt-4"
            label={ctaLabel}
          />
        </div>
      </div>

      <div className="container flex flex-col items-center gap-6">
        {navItems.length > 0 && (
          <nav aria-label={t('footerAriaLabel')}>
            <ul className="flex flex-wrap items-center justify-center gap-6">
              {navItems.map(({ link }, i) => (
                <li key={i}>
                  <CMSLink className="font-medium transition-opacity hover:opacity-75" {...link} />
                </li>
              ))}
            </ul>
          </nav>
        )}

        {socials.length > 0 && (
          <nav aria-label={t('socialAriaLabel')}>
            <ul className="flex flex-wrap items-center justify-center gap-4">
              {socials.map((social) => {
                const Icon = SOCIAL_ICONS[social.platform] ?? Globe
                const label = t.has(`social.${social.platform}`)
                  ? t(`social.${social.platform}`)
                  : social.platform

                return (
                  <li key={social.id ?? `${social.platform}-${social.url}`}>
                    <a
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="flex size-10 items-center justify-center rounded-full text-foreground transition-opacity hover:opacity-70"
                    >
                      <Icon className="size-5" aria-hidden="true" />
                    </a>
                  </li>
                )
              })}
            </ul>
          </nav>
        )}

        <nav aria-label={t('legalAriaLabel')}>
          <ul className="flex flex-wrap items-center justify-center gap-6">
            {legalLinks.map(({ link }, i) => (
              <li key={i}>
                <CMSLink
                  className="text-sm text-muted-foreground transition-opacity hover:opacity-75"
                  {...link}
                />
              </li>
            ))}
            <li>
              <CookieButton className="text-sm text-muted-foreground transition-opacity hover:opacity-75" />
            </li>
          </ul>
        </nav>

        <p className="text-sm text-muted-foreground">{copyright}</p>
      </div>

      <div
        className="mt-10 w-full overflow-hidden md:mt-14 lg:mt-20"
        aria-label="THALIO"
        role="img"
      >
        <svg
          className="w-full translate-y-[8%]"
          viewBox="0 0 1000 200"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="thalio-footer-grad"
              x1="500"
              y1="0"
              x2="500"
              y2="200"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stopColor="var(--color-primary)" stopOpacity="1" />
              <stop offset="1" stopColor="var(--color-primary)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <text
            x="0"
            y="195"
            fontSize="240"
            fontWeight="700"
            fontFamily="var(--font-heading), ui-sans-serif, system-ui, sans-serif"
            fill="url(#thalio-footer-grad)"
            textLength="1000"
            lengthAdjust="spacingAndGlyphs"
          >
            THALIO
          </text>
        </svg>
      </div>
    </footer>
  )
}
