import type { GlobalAfterChangeHook } from 'payload'

import { revalidateTag } from 'next/cache'
import { DEFAULT_LOCALE, isSupportedLocale } from '@/i18n/locales'

export const revalidateSiteSettings: GlobalAfterChangeHook = ({
  doc,
  req: { payload, context, locale },
}) => {
  const activeLocale = isSupportedLocale(locale) ? locale : DEFAULT_LOCALE

  if (!context.disableRevalidate) {
    payload.logger.info(`Revalidating site settings (${activeLocale})`)

    revalidateTag(`global_site-settings_${activeLocale}`, 'max')
  }

  return doc
}
