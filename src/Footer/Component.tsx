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
import type { Media } from '@/payload-types'
import { CMSLink } from '@/components/Link'
import { CookieButton } from '@/components/Cookies/FloatingButton'
import { OceanAtmosphere } from '@/components/OceanAtmosphere'
import { Link } from '@/i18n/navigation'
import { getMediaUrl } from '@/utilities/getMediaUrl'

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

  const logoMedia =
    siteSettings?.logoDark && typeof siteSettings.logoDark === 'object'
      ? (siteSettings.logoDark as Media)
      : null
  const isSvgLogo = Boolean(logoMedia?.mimeType?.includes('svg') || logoMedia?.url?.endsWith('.svg'))
  const logoVariant = !isSvgLogo ? logoMedia?.sizes?.small : undefined
  const logoRawUrl = logoVariant?.url || logoMedia?.url
  const logoSrc = logoRawUrl ? getMediaUrl(logoRawUrl, logoMedia?.updatedAt) : null

  return (
    <footer className="relative mt-auto flex w-full flex-col items-center gap-14 overflow-hidden pt-28 text-primary-foreground lg:pt-32">
      <OceanAtmosphere />

      {logoSrc && (
        <div className="relative z-10 container flex justify-center">
          <Link href="/" className="block" aria-label={siteName}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoSrc}
              alt={siteName}
              width={logoVariant?.width ?? logoMedia?.width ?? undefined}
              height={logoVariant?.height ?? logoMedia?.height ?? undefined}
              className="h-16 w-auto md:h-20 lg:h-24"
              loading="lazy"
              decoding="async"
            />
          </Link>
        </div>
      )}

      <div className="relative z-10 container flex flex-col items-center gap-6">
        {navItems.length > 0 && (
          <nav aria-label={t('footerAriaLabel')}>
            <ul className="flex flex-wrap items-center justify-center gap-6">
              {navItems.map(({ link }, i) => (
                <li key={i}>
                  <CMSLink
                    className="font-medium text-primary-50/90 transition-opacity hover:opacity-75"
                    {...link}
                  />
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
                      className="flex size-10 items-center justify-center rounded-full text-primary-50/90 transition-opacity hover:opacity-70"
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
                  className="text-sm text-primary-100/55 transition-opacity hover:opacity-75"
                  {...link}
                />
              </li>
            ))}
            <li>
              <CookieButton className="text-sm text-primary-100/55 transition-opacity hover:opacity-75" />
            </li>
          </ul>
        </nav>

        <p className="text-sm text-primary-100/50">{copyright}</p>
      </div>

      <div
        className="relative z-10 mt-10 w-full overflow-hidden md:mt-14 lg:mt-20"
        aria-label="THALIO"
        role="img"
      >
        {/* Murky depth haze over the sunken mark */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(180deg,transparent,rgb(0_16_24/55%))]"
        />
        <svg
          className="w-full translate-y-[12%] opacity-90 blur-[0.4px] motion-safe:animate-ocean-wordmark"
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
              <stop offset="0" stopColor="var(--color-primary-200)" stopOpacity="0.55" />
              <stop offset="0.45" stopColor="var(--color-primary-400)" stopOpacity="0.28" />
              <stop offset="1" stopColor="var(--color-primary-950)" stopOpacity="0" />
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
