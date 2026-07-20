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

const OCEAN_BUBBLES = [
  { left: '12%', bottom: '8%', size: 'size-2', color: 'bg-primary-100/50', duration: 10, delay: 0 },
  { left: '38%', bottom: '5%', size: 'size-2.5', color: 'bg-primary-100/40', duration: 9, delay: 1.4 },
  { left: '62%', bottom: '10%', size: 'size-2', color: 'bg-primary-200/45', duration: 11, delay: 2.8 },
  { left: '81%', bottom: '6%', size: 'size-1.5', color: 'bg-primary-100/55', duration: 8, delay: 0.7 },
  { left: '24%', bottom: '12%', size: 'size-1.5', color: 'bg-primary-200/40', duration: 10, delay: 3.6 },
  { left: '7%', bottom: '4%', size: 'size-2.5', color: 'bg-primary-100/35', duration: 12, delay: 4.2 },
  { left: '52%', bottom: '7%', size: 'size-3', color: 'bg-primary-200/30', duration: 13, delay: 2.1 },
  { left: '69%', bottom: '2%', size: 'size-2', color: 'bg-primary-200/40', duration: 11.5, delay: 3.2 },
  { left: '88%', bottom: '13%', size: 'size-1.5', color: 'bg-primary-200/50', duration: 7, delay: 0.9 },
  { left: '45%', bottom: '11%', size: 'size-2', color: 'bg-primary-100/40', duration: 10.5, delay: 5.5 },
] as const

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
    <footer className="relative mt-auto flex w-full flex-col items-center gap-14 overflow-hidden pt-28 text-primary-foreground lg:pt-32">
      {/* Ocean depth: surface → abyss */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,var(--background)_0%,var(--color-primary-200)_18%,var(--color-primary-700)_48%,var(--color-primary-950)_72%,#001018_100%)]"
      />
      {/* Soft surface shimmer */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(ellipse_at_50%_0%,rgb(255_255_255/45%)_0%,transparent_70%)] motion-safe:animate-ocean-surface"
      />
      {/* God rays filtering down */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40 motion-safe:animate-ocean-rays [background:repeating-linear-gradient(105deg,transparent_0_8%,rgb(178_233_255/18%)_10%,transparent_14%_28%)] mask-[linear-gradient(180deg,rgb(0_0_0/55%)_0%,transparent_75%)]"
      />
      {/* Drifting caustics near the wordmark */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] opacity-30 motion-safe:animate-ocean-caustics [background:radial-gradient(ellipse_40%_30%_at_20%_60%,rgb(109_217_255/35%),transparent_55%),radial-gradient(ellipse_35%_25%_at_75%_40%,rgb(178_233_255/28%),transparent_50%),radial-gradient(ellipse_50%_35%_at_50%_80%,rgb(32_200_255/22%),transparent_60%)]"
      />
      {/* Rising bubbles — two phases per stream so they never gap */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {OCEAN_BUBBLES.flatMap((bubble, i) =>
          [0, 0.5].map((phase) => (
            <span
              key={`${i}-${phase}`}
              className={`absolute rounded-full motion-safe:animate-ocean-bubble ${bubble.size} ${bubble.color}`}
              style={{
                left: bubble.left,
                bottom: bubble.bottom,
                animationDuration: `${bubble.duration}s`,
                animationDelay: `${-((bubble.duration * phase) + bubble.delay)}s`,
              }}
            />
          )),
        )}
      </div>

      <div className="relative z-10 container space-y-3 text-center">
        <h2 className="text-2xl tracking-tight text-secondary-950 md:text-4xl lg:text-5xl">
          {ctaTitle}
        </h2>
        {ctaDescription && (
          <p className="mx-auto max-w-xl text-balance leading-snug text-secondary-900/75">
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
