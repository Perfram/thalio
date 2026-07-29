import React from 'react'
import { getTranslations } from 'next-intl/server'

import type { CaseStudy } from '@/payload-types'

import { Media } from '@/components/Media'
import { CaseStudySidebarCTA } from '@/components/CaseStudy/CaseStudySidebarCTA'

type Props = {
  caseStudy: CaseStudy
}

function formatWebsiteLabel(url: string): string {
  try {
    const parsed = new URL(url.startsWith('http') ? url : `https://${url}`)
    return parsed.hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

function normalizeWebsiteHref(url: string): string {
  if (/^https?:\/\//i.test(url)) return url
  return `https://${url}`
}

export const CaseStudySidebar: React.FC<Props> = async ({ caseStudy }) => {
  const { centerType, customerLogo, customerName, location, summary, website } = caseStudy
  const t = await getTranslations('caseStudies')

  const logo = customerLogo && typeof customerLogo === 'object' ? customerLogo : null
  const hasDetails = Boolean(customerName || summary || centerType || location || website)

  return (
    <aside className="lg:col-span-3 col-span-12 lg:order-2 order-1 lg:sticky lg:top-30">
      <div className="flex flex-col gap-5">
        {(hasDetails || logo) && (
          <div className="flex flex-col items-start rounded-xl border border-border bg-card py-6">
            {logo && (
              <div className="mb-6 px-5 w-full">
                <div className="relative h-8 w-full max-w-45">
                  <Media
                    resource={logo}
                    fill
                    htmlElement={null}
                    imgClassName="object-contain object-left"
                    pictureClassName="absolute inset-0"
                    size="180px"
                  />
                </div>
              </div>
            )}

            {customerName && (
              <div className="mb-5 px-5 last:mb-0 w-full">
                <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {t('sidebar.company')}
                </div>
                <div className="text-sm font-medium text-foreground">{customerName}</div>
                {summary && (
                  <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{summary}</p>
                )}
              </div>
            )}

            {centerType && (
              <div className="mb-5 px-5 last:mb-0 w-full">
                <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {t('sidebar.centerType')}
                </div>
                <div className="text-sm text-foreground">{t(`centerType.${centerType}`)}</div>
              </div>
            )}

            {location && (
              <div className="mb-5 w-full px-5 last:mb-0">
                <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {t('sidebar.location')}
                </div>
                <div className="text-sm text-foreground">{location}</div>
              </div>
            )}

            {website && (
              <div className="mb-5 px-5 last:mb-0 w-full">
                <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {t('sidebar.website')}
                </div>
                <a
                  href={normalizeWebsiteHref(website)}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="text-sm text-foreground underline underline-offset-4 hover:text-primary"
                >
                  {formatWebsiteLabel(website)}
                </a>
              </div>
            )}
          </div>
        )}

        <CaseStudySidebarCTA />
      </div>
    </aside>
  )
}
