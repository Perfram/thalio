import { CMSLink } from '@/components/Link'
import { getCachedGlobal } from '@/utilities/getGlobals'
import type { LocaleCode } from '@/i18n/locales'
import { getLocale, getTranslations } from 'next-intl/server'

/**
 * Blog-sidebar CTA — reuses Footer global CTA fields so messaging/link stay
 * editable in one place, but with a filled brand treatment so it stands out
 * from the bordered TOC / share widgets.
 */
export const PostSidebarCTA: React.FC = async () => {
  const locale = (await getLocale()) as LocaleCode
  const t = await getTranslations('footer')
  const tPost = await getTranslations('blog.post')
  const footerData = await getCachedGlobal('footer', 1, locale)()

  const title = footerData?.ctaTitle || tPost('ctaFallbackTitle')
  const description = footerData?.ctaDescription || tPost('ctaFallbackDescription')
  const ctaLink = footerData?.ctaLink
  const label = ctaLink?.label || t('ctaFallback')

  if (!title && !description) return null

  return (
    <div className="relative overflow-hidden rounded-xl bg-primary p-5 text-primary-foreground shadow-sm">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-6 -top-8 size-28 rounded-full bg-accent/25 blur-2xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-10 -left-4 size-24 rounded-full bg-primary-300/20 blur-2xl"
      />

      <div className="relative flex flex-col gap-3">
        <p className="text-xs font-medium uppercase tracking-wide text-accent">{tPost('ctaEyebrow')}</p>
        {title && <p className="text-lg font-medium leading-snug tracking-tight">{title}</p>}
        {description && (
          <p className="text-sm leading-relaxed text-primary-foreground/75">{description}</p>
        )}
        <CMSLink
          type={ctaLink?.type || 'custom'}
          url={ctaLink?.url || '#'}
          reference={ctaLink?.reference}
          newTab={ctaLink?.newTab}
          appearance="accent"
          size="default"
          className="mt-1 w-full"
          label={label}
        />
      </div>
    </div>
  )
}
