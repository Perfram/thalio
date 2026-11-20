import { CMSLink } from '@/components/Link'
import { getCachedGlobal } from '@/utilities/getGlobals'
import type { LocaleCode } from '@/i18n/locales'
import { getLocale, getTranslations } from 'next-intl/server'

/**
 * Case-study sidebar CTA — same footer link target as the blog CTA, but with
 * social-proof copy and an accent treatment so it feels distinct next to the
 * company card.
 */
export const CaseStudySidebarCTA: React.FC = async () => {
  const locale = (await getLocale()) as LocaleCode
  const t = await getTranslations('caseStudies.sidebar')
  const tFooter = await getTranslations('footer')
  const headerData = await getCachedGlobal('header', 1, locale)()

  const title = t('ctaTitle')
  const description = t('ctaDescription')
  const ctaLink = headerData?.ctaLink
  const hasCtaDestination = Boolean(
    (ctaLink?.type === 'reference' && ctaLink?.reference?.value) ||
      (ctaLink?.type !== 'reference' && ctaLink?.url),
  )
  const label = ctaLink?.label || tFooter('ctaFallback')

  return (
    <div className="relative overflow-hidden rounded-xl bg-accent-400 p-5 text-foreground">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-8 -top-10 size-28 rounded-full bg-accent/40 blur-2xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-12 -left-6 size-24 rounded-full bg-primary/10 blur-2xl"
      />

      <div className="relative flex flex-col gap-3">
        <p className="text-xs font-medium uppercase tracking-wide text-accent-800">{t('ctaEyebrow')}</p>
        <p className="text-lg font-semibold leading-snug tracking-tight text-accent-950">{title}</p>
        <p className="text-sm leading-relaxed text-accent-950">{description}</p>
        <CMSLink
          type={hasCtaDestination ? ctaLink?.type || 'custom' : 'custom'}
          url={hasCtaDestination ? ctaLink?.url : '/schedule-demo'}
          reference={hasCtaDestination ? ctaLink?.reference : null}
          newTab={ctaLink?.newTab}
          appearance="default"
          size="default"
          className="mt-1 w-full"
          label={label}
        />
      </div>
    </div>
  )
}
