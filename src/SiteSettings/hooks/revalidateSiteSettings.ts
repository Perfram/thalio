import type { GlobalAfterChangeHook } from 'payload'

import { revalidateTag } from 'next/cache'
import { LOCALE_CODES } from '@/i18n/locales'

export const revalidateSiteSettings: GlobalAfterChangeHook = ({
  doc,
  req: { payload, context },
}) => {
  if (!context.disableRevalidate) {
    payload.logger.info('Revalidating site settings across all locales')

    for (const code of LOCALE_CODES) {
      revalidateTag(`global_site-settings_${code}`, 'max')
    }
  }

  return doc
}
