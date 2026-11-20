import type { Metadata } from 'next'

import { cn } from '@/utilities/ui'
import { Indie_Flower, Montserrat, Open_Sans } from 'next/font/google'
import React from 'react'

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
  display: 'swap',
})

const openSans = Open_Sans({
  subsets: ['latin'],
  variable: '--font-open-sans',
  display: 'swap',
})

const indieFlower = Indie_Flower({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-indie-flower',
  display: 'swap',
})

import { AdminBar } from '@/components/AdminBar'
import { JsonLd } from '@/components/JsonLd'
import { Footer } from '@/Footer/Component'
import { Header } from '@/Header/Component'
import { Providers } from '@/providers'
import { getAbsoluteMediaUrl } from '@/utilities/getMediaUrl'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { draftMode } from 'next/headers'
import { NextIntlClientProvider } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'

import '../globals.css'
import { getServerSideURL } from '@/utilities/getURL'
import { DEFAULT_SITE_NAME, getCachedSiteSettings } from '@/SiteSettings/getCachedSiteSettings'
import { buildRobots, langToOgLocale } from '@/utilities/seo'
import { buildLocalizedPath } from '@/config/site'
import { LOCALE_CODES, isSupportedLocale } from '@/i18n/locales'

type LayoutParams = Promise<{ locale: string }>

type Args = {
  children: React.ReactNode
  params: LayoutParams
}

export function generateStaticParams() {
  return LOCALE_CODES.map((locale) => ({ locale }))
}

export default async function RootLayout({ children, params: paramsPromise }: Args) {
  const { locale } = await paramsPromise
  if (!isSupportedLocale(locale)) notFound()
  setRequestLocale(locale)

  const { isEnabled } = await draftMode()
  const siteUrl = getServerSideURL()
  const siteSettings = await getCachedSiteSettings(locale).catch(() => null)
  const t = await getTranslations('common')

  const siteName = siteSettings?.siteName || DEFAULT_SITE_NAME
  const lang = locale

  const analyticsConfig = {
    gtmId: siteSettings?.gtmId || undefined,
    gtmScriptUrl: siteSettings?.gtmScriptUrl || undefined,
  }

  const faviconUrl =
    siteSettings?.favicon && typeof siteSettings.favicon === 'object' && siteSettings.favicon.url
      ? siteSettings.favicon.url
      : null

  const logoUrl =
    siteSettings?.logo && typeof siteSettings.logo === 'object'
      ? getAbsoluteMediaUrl(siteSettings.logo.url, siteUrl)
      : null

  const socialUrls = (siteSettings?.socials ?? [])
    .map((s) => s?.url)
    .filter((url): url is string => Boolean(url))

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteName,
    url: siteUrl,
    ...(siteSettings?.description ? { description: siteSettings.description } : {}),
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${siteUrl}${buildLocalizedPath(locale, '/search')}?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  }

  const organizationSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteName,
    url: siteUrl,
    ...(logoUrl ? { logo: logoUrl } : {}),
    ...(siteSettings?.description ? { description: siteSettings.description } : {}),
    ...(socialUrls.length > 0 ? { sameAs: socialUrls } : {}),
    ...(siteSettings?.address
      ? {
          address: {
            '@type': 'PostalAddress',
            streetAddress: siteSettings.address,
          },
        }
      : {}),
    ...(siteSettings?.contactEmail || siteSettings?.phone
      ? {
          contactPoint: {
            '@type': 'ContactPoint',
            contactType: 'customer support',
            ...(siteSettings.contactEmail ? { email: siteSettings.contactEmail } : {}),
            ...(siteSettings.phone ? { telephone: siteSettings.phone } : {}),
          },
        }
      : {}),
  }

  return (
    <html className={cn(montserrat.variable, openSans.variable, indieFlower.variable)} lang={lang}>
      <head>
        {faviconUrl ? (
          <link href={faviconUrl} rel="icon" />
        ) : (
          <>
            <link href="/favicon.ico" rel="icon" sizes="32x32" />
            <link href="/favicon.svg" rel="icon" type="image/svg+xml" />
          </>
        )}
        <JsonLd schema={websiteSchema} />
        <JsonLd schema={organizationSchema} />
      </head>
      <body>
        <NextIntlClientProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-background focus:px-4 focus:py-2 focus:text-foreground focus:shadow"
          >
            {t('skipToContent')}
          </a>
          <Providers analyticsConfig={analyticsConfig}>
            <AdminBar
              adminBarProps={{
                preview: isEnabled,
              }}
            />

            <Header />
            <main
              id="main-content"
              className="pt-[calc(7rem+var(--admin-bar-h)+var(--announcement-h))] md:pt-[calc(8rem+var(--admin-bar-h)+var(--announcement-h))]"
            >
              {children}
            </main>
            <Footer />
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}

export async function generateMetadata({
  params: paramsPromise,
}: {
  params: LayoutParams
}): Promise<Metadata> {
  const { locale: rawLocale } = await paramsPromise
  const locale = isSupportedLocale(rawLocale) ? rawLocale : LOCALE_CODES[0]
  const serverUrl = getServerSideURL()
  const siteSettings = await getCachedSiteSettings(locale).catch(() => null)

  const siteName = siteSettings?.siteName || DEFAULT_SITE_NAME
  const description = siteSettings?.description || ''
  const ogLocale = langToOgLocale(locale)
  const twitterHandle = siteSettings?.twitterHandle || undefined
  const googleVerification = siteSettings?.googleSiteVerification || undefined

  const ogImageUrl =
    siteSettings?.defaultOgImage && typeof siteSettings.defaultOgImage === 'object'
      ? getAbsoluteMediaUrl(
          siteSettings.defaultOgImage.sizes?.og?.url || siteSettings.defaultOgImage.url,
          serverUrl,
        ) || `${serverUrl}/website-template-OG.webp`
      : `${serverUrl}/website-template-OG.webp`

  return {
    metadataBase: new URL(serverUrl),
    // Routes build their own full titles (e.g. "Post | Site"), so this is only
    // the fallback used by routes that don't set their own title.
    title: siteName,
    description: description || undefined,
    applicationName: siteName,
    // Per-route metadata overrides this. Default is indexable.
    robots: buildRobots(),
    openGraph: mergeOpenGraph({
      siteName,
      title: siteName,
      description,
      locale: ogLocale,
      images: [{ url: ogImageUrl }],
    }),
    twitter: {
      card: 'summary_large_image',
      title: siteName,
      description: description || undefined,
      images: [ogImageUrl],
      ...(twitterHandle ? { site: twitterHandle, creator: twitterHandle } : {}),
    },
    ...(googleVerification ? { verification: { google: googleVerification } } : {}),
  }
}
